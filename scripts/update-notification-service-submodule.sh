#!/usr/bin/env bash
# Run in a clean CI checkout. Does not check out or edit Notification Service's working tree.
set -euo pipefail

: "${TARGET_BRANCH:?Set TARGET_BRANCH to the StudyMap branch to update}"
git check-ref-format "refs/heads/$TARGET_BRANCH"

if ! git diff --cached --quiet; then
  echo "Refusing to commit unrelated staged changes." >&2
  exit 1
fi

submodule_path=$(git config -f .gitmodules --get submodule.studymap-notification.path)
submodule_url=$(git config -f .gitmodules --get submodule.studymap-notification.url)
submodule_branch=$(git config -f .gitmodules --get submodule.studymap-notification.branch)

if [[ "$submodule_path" != studymap-notification || "$submodule_branch" != main ]]; then
  echo "Expected studymap-notification configured to track main in .gitmodules." >&2
  exit 1
fi

entry=$(git ls-tree HEAD -- studymap-notification)
if [[ "$entry" != '160000 commit '* ]]; then
  echo "studymap-notification is not a recorded Git submodule." >&2
  exit 1
fi

current_sha=$(git rev-parse HEAD:studymap-notification)
latest_sha=$(git ls-remote --exit-code --heads "$submodule_url" refs/heads/main | awk '{print $1}')
if [[ ! "$latest_sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Could not resolve exactly one Notification Service main commit." >&2
  exit 1
fi

if [[ "$current_sha" == "$latest_sha" ]]; then
  echo "Notification Service is already current: $latest_sha"
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    printf 'Notification Service main is already current: `%s`. No commit created.\n' "$latest_sha" >> "$GITHUB_STEP_SUMMARY"
  fi
  exit 0
fi

# Gitlinks store an object ID; fetching/cloning every service is unnecessary.
git update-index --cacheinfo 160000 "$latest_sha" studymap-notification
if [[ "$(git diff --cached --name-only)" != studymap-notification ]]; then
  echo "Unexpected staged paths; refusing to commit." >&2
  exit 1
fi

git -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit -m "chore: update studymap-notification to ${latest_sha:0:7}"

# No force push: concurrent changes and branch rules must be respected.
git push origin "HEAD:refs/heads/$TARGET_BRANCH"

if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  printf 'Updated Notification Service main: `%s` → `%s` on StudyMap `%s`.\n' \
    "$current_sha" "$latest_sha" "$TARGET_BRANCH" >> "$GITHUB_STEP_SUMMARY"
fi
