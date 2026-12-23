## MODIFIED Requirements

### Requirement: Partial failure

The extension SHALL report a failed batch fetch and offer a manual retry. It SHALL NOT start per-channel fallback requests.

#### Scenario: One channel fails

- **WHEN** a channel failure causes the batch fetch to fail
- **THEN** the view SHALL show an error and offer a retry
- **AND** it SHALL NOT automatically retry individual channels

### Requirement: Load error recovery

The extension SHALL provide a recovery action when it cannot load the channel list or streams.

#### Scenario: Channel list cannot be loaded

- **WHEN** the channel list cannot be loaded
- **THEN** the view SHALL show an error and direct the user to reopen Browse Streams
- **AND** it SHALL NOT start a stream fetch

#### Scenario: Stream view cannot be loaded

- **WHEN** the stream fetch fails
- **THEN** the view SHALL show an error and offer a retry
