# Spec Delta

## Purpose

Quản lý thống nhất các gói FREE, PRO và PREMIUM trong catalog thanh toán, đồng thời giữ đúng giá và quyền lợi đã chụp cho đơn hàng và kỳ entitlement hiện hành.

## ADDED Requirements

### Requirement: Admin manages exactly the supported plan tiers
The system MUST expose FREE, PRO, and PREMIUM catalog entries to administrators and reject unsupported or duplicate plan tiers at publication.

#### Scenario: Catalog contains all three tiers
- **WHEN** an administrator loads or publishes a catalog
- **THEN** the catalog contains exactly one FREE, one PRO, and one PREMIUM plan

#### Scenario: Unsupported tier is rejected
- **WHEN** an administrator submits a catalog containing ENTERPRISE or another unsupported tier
- **THEN** publication is rejected and the active version remains unchanged

### Requirement: FREE plan remains available and free
The system MUST keep FREE at zero price, active, and visible while allowing administrators to edit its benefits.

#### Scenario: Admin updates FREE benefits
- **WHEN** an administrator publishes changed FREE credit, upload, or roadmap limits
- **THEN** the new catalog stores those benefits while FREE remains zero-priced, active, and visible

#### Scenario: Invalid FREE state is rejected
- **WHEN** an administrator submits FREE with a non-zero price, inactive status, or hidden visibility
- **THEN** publication is rejected and the active version remains unchanged

### Requirement: Paid plans expose editable catalog fields
The system MUST allow administrators to edit price, benefits, active status, and visibility for both PRO and PREMIUM.

#### Scenario: Paid plan changes are published
- **WHEN** an administrator publishes valid changes to PRO or PREMIUM
- **THEN** the new version records the submitted price, benefits, active status, and visibility

### Requirement: New orders use the active catalog snapshot
The system MUST snapshot the selected plan's current price and benefits when creating an order and MUST NOT recalculate an existing order after catalog publication.

#### Scenario: Existing and new orders span a publication
- **WHEN** a catalog is published after an order has been created
- **THEN** that existing order retains its original snapshot and subsequently created orders use the new catalog

### Requirement: Current entitlement period retains its benefits
The system MUST preserve the benefits captured by a user's current entitlement period and apply newly published benefits only to a newly created period.

#### Scenario: Plan benefits change mid-period
- **WHEN** an administrator publishes changed benefits during an active entitlement period
- **THEN** the active period retains its captured quotas and the next period uses the new catalog benefits

### Requirement: Admin history and hidden plan count include paid tiers
The system MUST show plan history snapshots and hidden-plan statistics for both PRO and PREMIUM.

#### Scenario: PREMIUM visibility changes
- **WHEN** PREMIUM is hidden and the administrator views the catalog and its history
- **THEN** PREMIUM appears in the hidden count and in applicable before/after history snapshots

### Requirement: Public plan catalog supports all three tiers
The public plan catalog MUST return active and visible FREE, PRO, and PREMIUM entries and MUST exclude inactive or hidden entries.

#### Scenario: Active visible PREMIUM is returned
- **WHEN** PREMIUM is active and visible in the published catalog
- **THEN** the public plan endpoint includes PREMIUM with its current benefits and price

#### Scenario: Inactive or hidden plan is omitted
- **WHEN** a plan is inactive or hidden
- **THEN** the public plan endpoint omits that plan while existing order and entitlement snapshots remain readable
