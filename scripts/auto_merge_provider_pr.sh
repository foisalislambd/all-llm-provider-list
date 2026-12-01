#!/usr/bin/env bash
# Auto-merge a provider PR after "Check provider PR" succeeds.
#
# Runs in a workflow_run job on the default branch. Uses the GitHub API only:
# it never checks out or executes the pull request's code (forks included).
#
# Required env:
#   GH_TOKEN or GITHUB_TOKEN
#   REPO       owner/name
#   HEAD_SHA   validated head commit of the PR
#
# Optional:
#   DRY_RUN=1  evaluate but do not merge or comment
set -euo pipefail

REPO="${REPO:?REPO is required}"
HEAD_SHA="${HEAD_SHA:?HEAD_SHA is required}"
DRY_RUN="${DRY_RUN:-0}"

log() { printf '%s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

skip() {
  log "skip: $*"
  exit 0
}

# gh api --paginate --slurp returns an array of pages. Flatten array-pages or
# object pages that wrap a named array (e.g. check_runs).
pages() {
  gh api --paginate --slurp "$@"
}

flatten_array_pages() {
  pages "$1" | jq -c 'if length == 0 then [] elif (.[0] | type) == "array" then (add // []) else [.[]] end'
}

comment_pr() {
  local number="$1"
  local body="$2"
  if [[ "$DRY_RUN" == "1" ]]; then
    return 0
  fi
  gh pr comment "$number" --repo "$REPO" --body "$body" \
    || log "warning: could not comment on PR #${number}"
}

# --- locate the open PR whose head is exactly HEAD_SHA ---
# workflow_run.pull_requests is often empty for fork PRs, so search by SHA.
pr_json="$(
  flatten_array_pages "repos/${REPO}/pulls?state=open&per_page=100" \
    | jq -c --arg sha "$HEAD_SHA" '[.[] | select(.head.sha == $sha)]'
)"

pr_count="$(jq -r 'length' <<<"$pr_json")"
if [[ "$pr_count" -eq 0 ]]; then
  # Fallback: PRs associated with the commit (covers some timing/search gaps).
  # This endpoint 422s on an unknown SHA; treat that as "no PR".
  set +e
  fallback_out="$(flatten_array_pages "repos/${REPO}/commits/${HEAD_SHA}/pulls" 2>/dev/null)"
  fallback_status=$?
  set -e
  if [[ "$fallback_status" -eq 0 && -n "$fallback_out" ]]; then
    pr_json="$(jq -c --arg sha "$HEAD_SHA" '[.[] | select(.state == "open" and .head.sha == $sha)]' <<<"$fallback_out")"
    pr_count="$(jq -r 'length' <<<"$pr_json")"
  fi
fi

if [[ "$pr_count" -eq 0 ]]; then
  skip "no open PR with head SHA ${HEAD_SHA}"
fi
if [[ "$pr_count" -gt 1 ]]; then
  skip "multiple open PRs share head SHA ${HEAD_SHA}; needs manual review"
fi

pr="$(jq -c '.[0]' <<<"$pr_json")"
pr_number="$(jq -r '.number' <<<"$pr")"
pr_url="$(jq -r '.html_url' <<<"$pr")"
pr_title="$(jq -r '.title' <<<"$pr")"
pr_draft="$(jq -r '.draft' <<<"$pr")"
pr_author="$(jq -r '.user.login' <<<"$pr")"
pr_merged="$(jq -r '.merged // false' <<<"$pr")"

log "candidate: ${pr_url} by @${pr_author} (head ${HEAD_SHA})"

if [[ "$pr_draft" == "true" ]]; then
  skip "PR #${pr_number} is a draft"
fi
if [[ "$pr_merged" == "true" ]]; then
  skip "PR #${pr_number} is already merged"
fi

# Re-read the PR so we do not merge a newer head than the one we validated.
fresh="$(gh api "repos/${REPO}/pulls/${pr_number}")"
fresh_sha="$(jq -r '.head.sha' <<<"$fresh")"
fresh_state="$(jq -r '.state' <<<"$fresh")"
fresh_draft="$(jq -r '.draft' <<<"$fresh")"
if [[ "$fresh_state" != "open" ]]; then
  skip "PR #${pr_number} is no longer open"
fi
if [[ "$fresh_draft" == "true" ]]; then
  skip "PR #${pr_number} is a draft"
fi
if [[ "$fresh_sha" != "$HEAD_SHA" ]]; then
  skip "PR #${pr_number} head moved to ${fresh_sha}; waiting for a new validate run"
fi

# --- validate check must be green for this exact SHA ---
# Job name in .github/workflows/check-pr.yml is "validate".
check_ok="$(
  pages "repos/${REPO}/commits/${HEAD_SHA}/check-runs?per_page=100" \
    | jq -r '
        [.[].check_runs[]]
        | map(select(.name == "validate"))
        | if length == 0 then "missing"
          elif all(.status == "completed" and .conclusion == "success") then "ok"
          else "not-green"
          end
      '
)"
if [[ "$check_ok" != "ok" ]]; then
  skip "validate check is ${check_ok} for ${HEAD_SHA}"
fi

# --- file allowlist from the Pull Request Files API ---
files_json="$(flatten_array_pages "repos/${REPO}/pulls/${pr_number}/files?per_page=100")"
file_count="$(jq -r 'length' <<<"$files_json")"
if [[ "$file_count" -eq 0 ]]; then
  skip "PR #${pr_number} has no changed files"
fi

allow_re='^data/providers/[^/]+\.json$'
bad_paths="$(
  jq -r --arg re "$allow_re" '
    .[] | select((.filename | test($re)) | not) | .filename
  ' <<<"$files_json"
)"
if [[ -n "$bad_paths" ]]; then
  skip "PR #${pr_number} touches files outside data/providers/*.json:"$'\n'"${bad_paths}"
fi

bad_status="$(
  jq -r '
    .[] | select(.status != "added" and .status != "modified")
    | "\(.status) \(.filename)"
  ' <<<"$files_json"
)"
if [[ -n "$bad_status" ]]; then
  log "skip: PR #${pr_number} deletes or renames provider files; leaving it for manual review:"$'\n'"${bad_status}"
  comment_pr "$pr_number" "$(cat <<COMMENT
This PR was **not auto-merged** because it deletes or renames a provider file. Auto-merge only applies to adding a new \`data/providers/<slug>.json\` or editing a file you originally added. A maintainer will review it.
COMMENT
)"
  exit 0
fi

# --- edits to an existing file: only the original adder may auto-merge ---
# The original adder is the GitHub login on the oldest default-branch commit
# that introduced that path. Files created in the one-file-per-provider split
# all belong to that migration commit, so updates to those need a review.
modified_files="$(jq -r '.[] | select(.status == "modified") | .filename' <<<"$files_json")"
foreign_edits=()
while IFS= read -r path; do
  [[ -z "$path" ]] && continue
  encoded="$(jq -nr --arg p "$path" '$p | @uri')"
  # Commits API returns newest first; the last page item is the oldest commit.
  oldest="$(
    flatten_array_pages "repos/${REPO}/commits?path=${encoded}&per_page=100" \
      | jq -c 'if length == 0 then null else .[-1] end'
  )"
  if [[ "$oldest" == "null" ]]; then
    foreign_edits+=("${path} (not found on the default branch)")
    continue
  fi
  adder="$(jq -r '.author.login // empty' <<<"$oldest")"
  if [[ -z "$adder" ]]; then
    foreign_edits+=("${path} (could not determine original author)")
    continue
  fi
  if [[ "$adder" != "$pr_author" ]]; then
    foreign_edits+=("${path} (added by @${adder})")
  fi
done <<<"$modified_files"

if [[ "${#foreign_edits[@]}" -gt 0 ]]; then
  listed="$(printf '%s\n' "${foreign_edits[@]}")"
  log "skip: PR #${pr_number} edits a provider originally added by someone else:"$'\n'"${listed}"
  comment_pr "$pr_number" "$(cat <<COMMENT
This PR was **not auto-merged** because it edits an existing provider file that you did not originally add:

\`\`\`
${listed}
\`\`\`

Auto-merge is limited to new \`data/providers/<slug>.json\` files and to edits of a provider you introduced. A maintainer will review this change.
COMMENT
)"
  exit 0
fi

added_n="$(jq -r '[.[] | select(.status == "added")] | length' <<<"$files_json")"
modified_n="$(jq -r '[.[] | select(.status == "modified")] | length' <<<"$files_json")"
log "eligible: ${added_n} new file(s), ${modified_n} edit(s) by original author @${pr_author}"

if [[ "$DRY_RUN" == "1" ]]; then
  log "DRY_RUN=1: would squash-merge PR #${pr_number} and dispatch Build catalog"
  exit 0
fi

# --- squash-merge, then kick Build catalog (GITHUB_TOKEN merges do not fire push workflows) ---
commit_title="${pr_title} (#${pr_number})"
set +e
merge_out="$(
  gh api -X PUT "repos/${REPO}/pulls/${pr_number}/merge" \
    -f merge_method=squash \
    -f commit_title="$commit_title" \
    -f sha="$HEAD_SHA" 2>&1
)"
merge_status=$?
set -e

if ! jq -e '.merged == true' <<<"$merge_out" >/dev/null 2>&1; then
  message="$(jq -r '.message // .' <<<"$merge_out" 2>/dev/null || printf '%s' "$merge_out")"
  if [[ "$merge_status" -ne 0 ]] && grep -qiE 'already been merged|pull request is not open' <<<"$message"; then
    skip "PR #${pr_number} was merged by someone else: ${message}"
  fi
  die "merge of PR #${pr_number} failed: ${message}"
fi

log "merged: ${pr_url} @ $(jq -r '.sha' <<<"$merge_out")"

comment_pr "$pr_number" "$(cat <<COMMENT
Automatically squash-merged because this PR only adds or edits \`data/providers/<slug>.json\` (edits are limited to files the author originally added) and the validate check passed on \`${HEAD_SHA:0:7}\`. The catalog and README will rebuild on main shortly.
COMMENT
)"

if gh workflow run "Build catalog" --repo "$REPO" --ref main; then
  log "dispatched workflow: Build catalog on main"
else
  log "warning: failed to dispatch Build catalog; a maintainer may need to run it manually"
fi
