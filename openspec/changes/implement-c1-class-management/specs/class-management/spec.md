# Spec Delta

## Purpose

Provide private teacher-owned classes with explicit student enrollment so later learning allocations have an isolated class scope.

## ADDED Requirements

### Requirement: Teacher class management
The system SHALL let teachers create classes with a required name and optional description, edit only their own classes, and retrieve their owned classes and student roster. Ownership SHALL come from the authenticated identity.

#### Scenario: Create and reload
- **WHEN** a teacher creates a named class and later reloads it
- **THEN** its name, description, owner and stable classId are preserved

#### Scenario: Invalid class name
- **WHEN** a teacher submits an empty or whitespace-only name
- **THEN** the request is rejected without saving a class

### Requirement: Explicit code and link enrollment
The system SHALL support authenticated students joining with a code or invitation link. Invitation preview SHALL expose only class name, description and the caller's membership status. Joining SHALL be explicit and repeat requests SHALL not duplicate membership. Join credentials SHALL only appear in owner responses.

#### Scenario: Join through a link
- **WHEN** an authenticated student opens an invitation and confirms joining
- **THEN** the class appears in their class list and they appear once in its roster

#### Scenario: Invalid invitation
- **WHEN** a student submits an unknown code
- **THEN** no membership is created and the API returns a not-found response

### Requirement: Membership lifecycle
The system SHALL let students leave their own classes and owners remove students. Removal SHALL revoke private access and remove the class from the student's list. Students SHALL be able to rejoin with a valid invitation.

#### Scenario: Leave and rejoin
- **WHEN** a student leaves and subsequently joins using the same valid invitation
- **THEN** they regain membership with one roster entry

#### Scenario: Owner removes a student
- **WHEN** the class owner removes an enrolled student
- **THEN** the removed student can no longer read the private class or roster

### Requirement: Private class authorization
The system SHALL restrict class reads and rosters to the owner or enrolled students, and edits and removals to the owning teacher. Authentication and role checks SHALL apply at API boundaries, independently of frontend controls.

#### Scenario: ID substitution
- **WHEN** another teacher or non-member student substitutes a private class ID in a read or mutation request
- **THEN** access is rejected and no data is changed or private roster returned

#### Scenario: Unauthenticated access
- **WHEN** an unauthenticated caller accesses class endpoints
- **THEN** the request is rejected

#### Scenario: Student tries creating a class
- **WHEN** a student calls the class creation endpoint
- **THEN** access is rejected
