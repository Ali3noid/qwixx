# Join and return to a room

Joining lets a second user enter a lobby by code or invitation link, see the shared participant list, and return through the participant cookie without creating another seat.

## Sub-features

- `join-code` joins through the code form on the home page.
- `join-link` joins through the invitation page for a known room URL.
- `join-sync` sends an authenticated SSE change event and exposes both participants to host and guest views.
- `join-reenter` restores the existing participant from the room-scoped cookie.

## How to get to it (user POV)

- Enter a room code and nickname under `Dołącz do gry` on the home page.
- Open `/room/<CODE>` from an invitation, enter a nickname, and choose `Dołącz do stołu`.
- Reopen the same room URL in the same browser session.

## Driving it with control-qwixx

Preconditions:

- `doctor` passes.
- `create "$QWIXX_VERIFY_RUN" host Ada` has created a lobby.

- **Join by code.** Run `control-qwixx join-code "$QWIXX_VERIFY_RUN" guest Bruno`. The home-page form redirects to the room and the guest view contains both `Ada` and `Bruno (Ty)`.
- **Join by invitation alternative.** On a fresh room and actor, run `control-qwixx join-link "$QWIXX_VERIFY_RUN" guest Bruno`. The unauthenticated invitation page shows the room code before the join form is submitted; the resulting lobby contains both users.
- **Observe host synchronization.** The join command first proves that an anonymous SSE request returns HTTP 401, then opens the host's authenticated stream before submitting the guest mutation. Inspect `evidence/anonymous-events.headers`, `host-join-events.headers`, and `host-join-events.body`; they prove authentication, HTTP 200, `text/event-stream`, `connected`, and `room-changed`. The subsequent `host-after-guest.html` is rendered with the host cookie and contains `Przy stole · 2/5`, `Ada (Ty)`, and `Bruno`.
- **Return.** Run `control-qwixx rejoin "$QWIXX_VERIFY_RUN" guest`. The same cookie jar renders `Bruno (Ty)` and still reports two players; it does not create a duplicate.
- **Proof.** Retain join headers/body, anonymous and authenticated SSE headers/body, pre-join page when using the link path, both post-join actor pages, guest cookie jar, rejoin page, and run notes.

## Gotchas

- `join-code` and `join-link` are alternative entry points; use separate fresh rooms when proving both because a nickname cannot join the same lobby twice.
- A room code identifies a room but does not authenticate a participant. The guest cookie is required for the authenticated room view.
- The saved SSE exchange proves server-side change notification. The harness does not execute browser JavaScript, so the subsequent render proves the resulting authoritative state but not `EventSource`-driven SvelteKit invalidation itself.
- Joining is allowed only while the room is in the lobby and only up to five participants.
