# Stream Listing Specification

## Purpose

The extension SHALL show what the saved channels are streaming, and make the interesting streams easy to find.

## Requirements

### Requirement: Live status

The extension SHALL report whether a stream is live, using a source that states it explicitly.

#### Scenario: Running stream

- **WHEN** a channel is broadcasting
- **THEN** the stream SHALL be presented as `LIVE`

#### Scenario: Already-published stream

- **WHEN** a listed stream is not broadcasting
- **THEN** it SHALL be presented as `RECORDING`

#### Scenario: Ordinary uploads

- **WHEN** a channel publishes a regular video that was never a live stream
- **THEN** it SHALL NOT appear in the list

### Requirement: Presentation

The extension SHALL present streams as cover art tiles with title, channel and state.

#### Scenario: Tile contents

- **WHEN** a stream is listed
- **THEN** the tile SHALL show its thumbnail, title, channel name and a state indicator
- **AND** the thumbnail SHALL fill the tile without letterboxing

### Requirement: Ordering

The extension SHALL put streams the user actually uses above the rest.

#### Scenario: Frequently opened streams

- **WHEN** the user has opened some streams before
- **THEN** those streams SHALL rank above the ones never opened

#### Scenario: Untouched streams

- **WHEN** no stream has been opened
- **THEN** live streams SHALL come before published ones

### Requirement: Filtering

The extension SHALL let the user narrow the list by state and by saved channel. Channel options SHALL reflect the saved channel list loaded when the view opens.

#### Scenario: Filter options

- **WHEN** the user opens the filter after the saved channel list loads
- **THEN** it SHALL offer an all-streams option and a filter option for every saved channel
- **AND** it SHALL include each saved channel regardless of how many streams it has
- **AND** it SHALL always offer `Live` and `Recordings` options, even when they have no streams

#### Scenario: Added or renamed channel

- **WHEN** the user opens the view after a channel is added or renamed
- **THEN** the filter SHALL show the current channel name without waiting for stream fetches to finish

#### Scenario: Removed channel

- **WHEN** the user opens the view after a channel is removed
- **THEN** the filter SHALL NOT offer the removed channel
- **AND** streams from that channel SHALL NOT be visible
- **AND** these changes SHALL NOT wait for stream fetches to finish

#### Scenario: Channel without streams

- **WHEN** the user selects a saved channel that has no streams
- **THEN** the view SHALL show an empty state and offer a way back to all streams

#### Scenario: Grouping follows the filter

- **WHEN** the user filters by channel
- **THEN** the remaining streams SHALL be grouped by state
- **AND** when filtering by state, they SHALL be grouped by channel

#### Scenario: Filter with no matches

- **WHEN** the selected filter matches nothing
- **THEN** the extension SHALL offer a way back to all streams

### Requirement: Search

The extension SHALL let the user find a stream by typing.

#### Scenario: Matching beyond the title

- **WHEN** the user types a channel name or a state
- **THEN** matching items SHALL be included even when the title does not contain the text

### Requirement: Partial failure

The extension SHALL keep showing what it could load when one channel fails.

#### Scenario: One channel fails

- **WHEN** loading a channel fails
- **THEN** the extension SHALL retry once
- **AND** on continued failure SHALL report the failure while showing the other channels

### Requirement: Instant first paint

After the current saved channel list loads, the extension SHALL show cached streams fetched for that list when available. It SHALL refresh streams in the background.

#### Scenario: Reopening the view

- **WHEN** the user reopens the streams view after a previous load and the current channel list loads
- **THEN** cached streams from saved channels SHALL appear without waiting for stream fetches to finish
- **AND** a refresh SHALL replace them in the background

#### Scenario: Changed channel list

- **WHEN** the saved channel list differs from the list used for a cached result
- **THEN** the view SHALL NOT show that cached result for the changed list

#### Scenario: Refresh

- **WHEN** the user selects Refresh
- **THEN** the view SHALL refresh streams for the channel list loaded when the view opened
- **AND** it SHALL keep the existing grid visible during the refresh

### Requirement: Empty states

The extension SHALL provide an appropriate next step when there are no channels or streams.

#### Scenario: No channels

- **WHEN** no channels are saved
- **THEN** the view SHALL offer to open the separate Manage Channels command
- **AND** it SHALL instruct the user to reopen Browse Streams after adding a channel

#### Scenario: No streams at all

- **WHEN** channels are saved but none has streams
- **THEN** the view SHALL offer to refresh

### Requirement: Independent channel management

Channel management SHALL remain a separate command. Browse Streams SHALL offer to open that command only when no channels are saved.

#### Scenario: Managing channels

- **WHEN** the user wants to change the channel list
- **THEN** the user SHALL use the separate Manage Channels command

### Requirement: Load error recovery

The extension SHALL direct the user to reopen Browse Streams when it cannot load the channel list or the stream view.

#### Scenario: Channel list cannot be loaded

- **WHEN** the channel list cannot be loaded
- **THEN** the view SHALL show an error and direct the user to reopen Browse Streams
- **AND** it SHALL NOT start a stream fetch

#### Scenario: Stream view cannot be loaded

- **WHEN** the stream view cannot be loaded
- **THEN** the view SHALL show an error and direct the user to reopen Browse Streams
