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

The extension SHALL let the user narrow the list by state and by channel.

#### Scenario: Filter options

- **WHEN** the user opens the filter
- **THEN** it SHALL offer all streams, one entry per channel, and one entry per state
- **AND** SHALL NOT offer a state that has no streams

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

The extension SHALL show the previous result immediately when it has one, then refresh.

#### Scenario: Reopening the view

- **WHEN** the user reopens the streams view after a previous load
- **THEN** the previous streams SHALL appear at once
- **AND** a refresh SHALL replace them in the background

### Requirement: Empty states

The extension SHALL never leave the user at a dead end.

#### Scenario: No channels

- **WHEN** no channels are saved
- **THEN** the view SHALL offer to add one and to manage the list

#### Scenario: No streams at all

- **WHEN** channels are saved but none has streams
- **THEN** the view SHALL offer to refresh, add a channel or manage the list
