# Stream Tool Specification

## Purpose

The extension SHALL obtain the metadata it needs to tell live streams apart, without assuming the user is a developer.

## Requirements

### Requirement: Tool detection

The extension SHALL prefer a tool the user already has and SHALL avoid redundant copies.

#### Scenario: Tool already available

- **WHEN** the required tool is available on the system
- **THEN** the extension SHALL use it and SHALL NOT download anything

#### Scenario: Previously installed copy

- **WHEN** the extension has installed the tool before
- **THEN** it SHALL reuse that copy instead of downloading again

### Requirement: Informed consent

The extension SHALL NOT download anything before the user agrees.

#### Scenario: Tool missing

- **WHEN** the tool is missing and the user asks for streams
- **THEN** the extension SHALL show a setup screen describing what will be downloaded, from where, and how large it is
- **AND** opening that screen SHALL NOT start a download

#### Scenario: Confirmed download

- **WHEN** the user confirms the download
- **THEN** the extension SHALL show progress while it runs
- **AND** on success SHALL return to the stream list and load it

### Requirement: Download integrity

The extension SHALL verify a download before using it.

#### Scenario: Verified binary

- **WHEN** the download completes
- **THEN** the extension SHALL compare it against the published checksum for that release
- **AND** SHALL discard it if the checksum does not match

#### Scenario: Failed download

- **WHEN** the download or verification fails
- **THEN** the extension SHALL leave nothing behind and SHALL report the failure

### Requirement: Transient failures

The extension SHALL not treat a single hiccup as a permanent failure.

#### Scenario: One failed run

- **WHEN** reading a channel fails once
- **THEN** the extension SHALL retry that channel
- **AND** SHALL only report it as failed if the retry fails too
