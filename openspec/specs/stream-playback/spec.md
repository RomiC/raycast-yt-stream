# Stream Playback Specification

## Purpose

The extension SHALL start the chosen stream on the user's own service with a single action.

## Requirements

### Requirement: Direct start

The extension SHALL start a stream on activation, without a confirmation step.

#### Scenario: Activation

- **WHEN** the user activates a stream
- **THEN** the extension SHALL send the stream link to the service immediately
- **AND** SHALL NOT ask for confirmation

#### Scenario: Window stays open

- **WHEN** a stream starts successfully
- **THEN** the list SHALL remain open so another stream can be started

### Requirement: Progress and confirmation

The extension SHALL give one unambiguous confirmation instead of a sequence of messages.

#### Scenario: Success

- **WHEN** the service accepts the stream
- **THEN** the extension SHALL show a single confirmation that names the outcome
- **AND** SHALL show progress while the request is in flight

#### Scenario: Failure

- **WHEN** the service rejects the stream or the request fails
- **THEN** the same message SHALL turn into a failure describing the reason
- **AND** the reason SHALL include the service status code when there is one

### Requirement: Input validation

The extension SHALL validate the stream reference before calling the service.

#### Scenario: Unexpected reference

- **WHEN** the stream reference is not a valid YouTube video identifier
- **THEN** the extension SHALL refuse before making any request

### Requirement: Visit tracking

The extension SHALL remember which streams the user actually uses.

#### Scenario: Starting or opening

- **WHEN** the user starts a stream, or opens it in a browser
- **THEN** that stream SHALL count as used for ordering

### Requirement: Secondary actions

The extension SHALL offer the obvious adjacent actions.

#### Scenario: Link actions

- **WHEN** the user views a stream
- **THEN** they SHALL be able to open it in a browser and copy its link
- **AND** the copy action SHALL use the platform-correct copy shortcut
