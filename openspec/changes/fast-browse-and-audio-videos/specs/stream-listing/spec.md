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

### Requirement: Instant first paint

When saved channels exist, the extension SHALL confirm that yt-dlp is available before it displays the stream grid. After a successful check, the extension SHALL show cached streams fetched for the loaded channel list when available. It SHALL refresh streams in the background.

#### Scenario: Checking tool availability

- **WHEN** the extension checks whether yt-dlp is available
- **THEN** it SHALL NOT display the stream grid until the check succeeds

#### Scenario: Reopening the view

- **WHEN** the user reopens the streams view after a previous load and the current channel list loads
- **AND** the yt-dlp availability check succeeds
- **THEN** cached streams from saved channels SHALL appear without waiting for stream fetches to finish
- **AND** a refresh SHALL replace them in the background

#### Scenario: Changed channel list

- **WHEN** the saved channel list differs from the list used for a cached result
- **THEN** the view SHALL NOT show that cached result for the changed list

#### Scenario: Refresh

- **WHEN** the user selects Refresh
- **THEN** the view SHALL refresh streams for the channel list loaded when the view opened
- **AND** it SHALL keep the existing grid visible during the refresh
