## MODIFIED Requirements

### Requirement: Transient failures

The extension SHALL offer a manual retry when a stream metadata fetch fails.

#### Scenario: One failed run

- **WHEN** the batch fetch fails
- **THEN** the extension SHALL show an error and offer a retry
- **AND** it SHALL NOT automatically retry individual channels
