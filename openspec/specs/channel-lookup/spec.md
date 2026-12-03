# Channel Lookup Specification

## Purpose

The extension SHALL turn whatever the user pastes into a canonical YouTube channel, so they never have to know the channel ID.

## Requirements

### Requirement: Accepted input forms

The extension SHALL accept a channel URL, an `@handle`, a bare channel ID, or a plain name.

#### Scenario: Handle or URL

- **WHEN** the user enters `@LofiGirl`, `https://www.youtube.com/@LofiGirl`, a `/channel/…` URL, a `/user/…` URL, or the same URL with a `/streams` suffix
- **THEN** all of them SHALL resolve to the same channel

#### Scenario: Plain name

- **WHEN** the user enters a name rather than a reference
- **THEN** the extension SHALL search YouTube restricted to channels and take the first result

#### Scenario: Link that is not a channel

- **WHEN** the user pastes a video URL or the YouTube home page
- **THEN** the extension SHALL refuse it up front instead of searching for it

### Requirement: Fetched details

The extension SHALL fill in the details the user should not have to type.

#### Scenario: Details appear after lookup

- **WHEN** a channel is found
- **THEN** the extension SHALL show its title, prefilled and editable
- **AND** SHALL show its description as read-only text
- **AND** SHALL keep the user's edited title only for the channel it was typed for

### Requirement: Responsive typing

The extension SHALL look up the channel while the user types, without blocking the form.

#### Scenario: Debounced lookup

- **WHEN** the user stops typing for a moment
- **THEN** the lookup SHALL run
- **AND** the form SHALL stay editable while it runs

#### Scenario: Superseded lookup

- **WHEN** the user keeps typing while a lookup is running
- **THEN** the earlier lookup SHALL be cancelled
- **AND** its result or error SHALL NOT reach the form

#### Scenario: No usable search results

- **WHEN** a search returns a page without channel results
- **THEN** the extension SHALL retry a few times before reporting that no channel was found
- **AND** the message SHALL suggest pasting the full channel URL

### Requirement: Clear failures

The extension SHALL distinguish its failures in language the user can act on.

#### Scenario: Unknown channel

- **WHEN** the handle or URL does not exist
- **THEN** the message SHALL say the channel was not found

#### Scenario: YouTube unreachable

- **WHEN** the request fails or the page cannot be read
- **THEN** the message SHALL describe a connection or parsing problem, not a missing channel
