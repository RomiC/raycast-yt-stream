# Configuration Specification

## Purpose

The extension SHALL be configured entirely through Raycast preferences, so no configuration file has to be edited by hand.

## Requirements

### Requirement: Service URL

The extension SHALL accept the base URL of the user's `yt-stream` service and SHALL NOT provide a default value.

#### Scenario: Base URL only

- **WHEN** the user enters `https://yt-stream.example.com:8443`
- **THEN** the extension SHALL use that origin and append its own API path
- **AND** a URL carrying a path, query or fragment SHALL be rejected with a message describing the expected shape

#### Scenario: Trailing whitespace or slash

- **WHEN** the user pastes `  https://host:8443/  `
- **THEN** the extension SHALL normalise it to `https://host:8443`

#### Scenario: Unsupported scheme

- **WHEN** the user enters a URL whose scheme is not HTTP or HTTPS
- **THEN** the extension SHALL refuse it before any request is made

### Requirement: API token

The extension SHALL store the API token as a password preference and SHALL keep it out of every observable surface.

#### Scenario: Token transport

- **WHEN** the extension calls the service
- **THEN** the token SHALL be sent only in the `Authorization` header
- **AND** it SHALL NOT appear in the URL, in a log, in a toast, or in an error message

#### Scenario: Empty token

- **WHEN** the stored token is empty or whitespace
- **THEN** starting a stream SHALL fail with a message pointing at the preferences

### Requirement: Missing configuration

The extension SHALL report configuration problems at the moment they matter, not at launch.

#### Scenario: Opening the streams view without configuration

- **WHEN** the user opens the stream view with missing or invalid preferences
- **THEN** the list SHALL still load, and only starting a stream SHALL report the problem
