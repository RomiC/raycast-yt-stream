# Channel Import and Export Specification

## Purpose

The extension SHALL let the user move their channel list between machines through a plain file.

## Requirements

### Requirement: Export

The extension SHALL write the channel list to a JSON file and reveal it to the user.

#### Scenario: Export with channels

- **WHEN** the user exports a non-empty list
- **THEN** the extension SHALL write a dated JSON file into its own support folder
- **AND** SHALL confirm how many channels were written
- **AND** SHALL reveal the file in the file manager

#### Scenario: Export with nothing to export

- **WHEN** the list is empty
- **THEN** the extension SHALL NOT create a file and SHALL say there is nothing to export

#### Scenario: Export contents

- **WHEN** a file is written
- **THEN** it SHALL contain the channel records only
- **AND** it SHALL NOT contain the API token

### Requirement: Import

The extension SHALL merge a chosen file into the saved list rather than replacing it.

#### Scenario: Merging

- **WHEN** the user imports a file whose channels do not exist yet
- **THEN** all of them SHALL be added
- **AND** the user SHALL be told how many were added and how many duplicates were skipped

#### Scenario: Existing channels win

- **WHEN** an imported channel already exists
- **THEN** the saved record SHALL be kept unchanged

#### Scenario: Repeated import

- **WHEN** the user imports the same file twice
- **THEN** the second import SHALL add nothing and report every entry as a duplicate

### Requirement: Import safety

The extension SHALL validate an import before writing anything.

#### Scenario: One bad record

- **WHEN** any record in the file is not a valid channel
- **THEN** the whole import SHALL be rejected
- **AND** the message SHALL name the offending entry
- **AND** the saved list SHALL be unchanged

#### Scenario: Malformed file

- **WHEN** the file is not valid JSON, or has neither a list nor a `channels` array
- **THEN** the extension SHALL report the format problem and write nothing

#### Scenario: Colliding local identifiers

- **WHEN** an imported record carries a local identifier that is already in use
- **THEN** the accepted record SHALL be stored under a new identifier, so removing or renaming it cannot affect another channel
