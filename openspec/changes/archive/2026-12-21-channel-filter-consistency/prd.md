# PRD: Channel-filter consistency

**Status:** Draft. A separate change covers media-fetch performance and ordinary videos.

## Problem

Browse Streams derives channel filter options from cached streams. It can show removed channels, omit new channels, and omit saved channels without streams.

## Goal

Show every saved channel in the filter without waiting for streams. Keep Browse Streams and Manage Channels independent.

## Requirements

- Use the same channel-list hook and storage for both commands. Load channels before Browse Streams fetches streams.
- Read channels when Browse Streams opens. Manual refresh uses that same list.
- Offer every saved channel as a filter option, regardless of stream count. Always offer the `Live` and `Recordings` state options.
- Keep channel management separate from Browse Streams. Offer to open the Manage Channels command when there are no channels.
- Show cached streams only when they were fetched for the loaded channel list. Do not reconcile old stream results with a different channel list.
- Reflect channel-list changes when the user reopens Browse Streams.

## Acceptance scenarios

- A saved channel with no streams appears in the filter. Selecting it shows an empty state and a way back to all streams.
- The user changes the channel list in Manage Channels and opens Browse Streams. The filter uses the updated list before the stream fetch finishes.
- The user selects Refresh. Browse Streams keeps its grid visible and fetches streams for its current channel list.
- A cached result belongs to a different channel list. Browse Streams does not show it for the current list.
- With no saved channels, Browse Streams offers to open the separate Manage Channels command. The user reopens Browse Streams after adding a channel.

## Out of scope

- Improving media-fetch performance, changing the media source, and adding ordinary videos.
- Changing the channel storage format or channel import and export.
