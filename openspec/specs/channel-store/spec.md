# Channel Store Specification

## Purpose

The extension SHALL persist the user's channels locally, in a form it can validate on every read.

## Requirements

### Requirement: Local persistence

The extension SHALL keep the channel list in Raycast local storage, with no external database and no background service of its own.

#### Scenario: Surviving a restart

- **WHEN** the user adds a channel and reopens Raycast later
- **THEN** the channel SHALL still be saved

#### Scenario: Record contents

- **WHEN** a channel is saved
- **THEN** the stored record SHALL carry the display title, the YouTube channel ID, the avatar URL, the channel description and a local identifier
- **AND** the channel page URL SHALL NOT be stored, because it is derived from the channel ID

### Requirement: Validation on read

The extension SHALL validate the stored list before using it, and SHALL refuse to overwrite data it cannot understand.

#### Scenario: Unreadable data

- **WHEN** the stored value is not valid JSON or not a list of channel records
- **THEN** the extension SHALL report the problem and SHALL leave the stored value untouched

#### Scenario: Older record shape

- **WHEN** a stored record predates a field that is now part of the shape
- **THEN** the missing field SHALL be normalised instead of rejecting the whole list

### Requirement: Channel identity

The extension SHALL treat the YouTube channel ID as the identity of a channel.

#### Scenario: Adding a channel twice

- **WHEN** the user adds a channel that is already saved
- **THEN** the extension SHALL refuse it with a message saying so

#### Scenario: Renaming

- **WHEN** the user renames a channel
- **THEN** only the display title SHALL change
- **AND** the channel ID and avatar SHALL remain untouched

#### Scenario: Empty title

- **WHEN** the user submits an empty title
- **THEN** the extension SHALL refuse to save and point at the field

### Requirement: Removing a channel

The extension SHALL remove a channel only after explicit confirmation.

#### Scenario: Confirmed removal

- **WHEN** the user confirms removal
- **THEN** the channel SHALL disappear from the list immediately
- **AND** only that channel SHALL be affected
