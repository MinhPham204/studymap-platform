# Proposal

## Why

C3 explicitly requires blocking legacy completion APIs that bypass learning requirements. The existing bulk endpoint writes DONE without evidence; the individual PATCH can produce the same result by looping over nodes.

## What Changes

- **BREAKING**: reject the retired bulk completion endpoint with HTTP 410 and a stable application error, without invoking persistence.
- Reject caller-supplied DONE through the individual status API with a clear completion-evidence error, preventing the same bypass through repeated PATCH requests.
- Preserve progress reads, existing stored completion evidence and non-completion status updates/reset behavior. Remove actionable manual completion controls from the learner UI while continuing to display existing DONE values.
- Add security/service/UI regression tests and evidence for this independent C3 delivery.

## Capabilities

### New Capabilities

- `learning-completion-authority`: Reject unsupported completion commands until evidence-backed completion is available.

### Modified Capabilities

None. No main specs exist in the local inventory.

## Impact

roadmap-service progress controller/service, shared error codes, learner status dropdown and roadmap outline. A/B publication, allocation integration and decisions D01/D02/D11 are not implemented or resolved by this change. The full C3 checklist remains open, including actual-node counting and the completion algorithm.
