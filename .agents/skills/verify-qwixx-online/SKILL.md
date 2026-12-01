---
name: verify-qwixx-online
description: Verify the Qwixx Online SvelteKit multiplayer web UI through its real HTTP forms, participant cookies, room pages, SSE synchronization, and action endpoint; use after UI, room lifecycle, session, synchronization, or multiplayer gameplay changes.
---

# Verify Qwixx Online

Drive an isolated Qwixx Online instance through the same SvelteKit routes used by a browser. The harness substitutes only the persistence boundary with the existing in-memory repository; page rendering, form actions, cookies, server authorization, room service, engine validation, and JSON gameplay actions remain real.

## Launch

Run from the repository root. Choose an unused port and a unique run ID so concurrent runs never share a process, cookies, room state, or evidence.

```sh
export QWIXX_VERIFY_RUN="$PWD/.verification/qwixx-online/$(date +%Y%m%d-%H%M%S)-$$"
./.agents/skills/verify-qwixx-online/scripts/control-qwixx start "$QWIXX_VERIFY_RUN" 4173
```

Run `start` in a dedicated terminal or long-lived execution session and keep it open. It replaces that process with Vite, records the exact PID and URL in the run directory, creates an empty in-memory room repository, and writes Vite output to `server.log`. The `STARTING` line identifies the process; `doctor` below waits for readiness and determines whether the app is usable.

Do not point this skill at a deployed instance or supply Supabase credentials. Do not reuse a run directory or a port owned by another process.

## Doctor

Run before the first drive, after any surprising response, and after restarting the instance:

```sh
./.agents/skills/verify-qwixx-online/scripts/control-qwixx doctor "$QWIXX_VERIFY_RUN"
```

`doctor` is read-only. It requires the recorded PID to be alive, verifies that the recorded URL returns HTTP 200, and checks the home page identity and both multiplayer entry forms. A failure means this instance must not be driven.

## Drive

Read `features/README.md`, then use these literal commands. Actor names identify isolated cookie jars, not application participant IDs.

```sh
./.agents/skills/verify-qwixx-online/scripts/control-qwixx create "$QWIXX_VERIFY_RUN" host Ada
./.agents/skills/verify-qwixx-online/scripts/control-qwixx join-code "$QWIXX_VERIFY_RUN" guest Bruno
./.agents/skills/verify-qwixx-online/scripts/control-qwixx rejoin "$QWIXX_VERIFY_RUN" guest
./.agents/skills/verify-qwixx-online/scripts/control-qwixx play-turn "$QWIXX_VERIFY_RUN" host guest
```

`create` stores the generated room code in `room-code.txt`. `join-code` uses the home-page code form. Use `join-link` instead to prove the invitation-page form:

```sh
./.agents/skills/verify-qwixx-online/scripts/control-qwixx join-link "$QWIXX_VERIFY_RUN" guest Bruno
```

The gameplay drive starts the game, submits both shared white-dice passes, proves that the guest cannot take the host's colored action, submits the host pass, and renders turn 2 with the host penalty. Every command fails on an unexpected HTTP status or missing user-visible text.

## Evidence

All proof is written under `$QWIXX_VERIFY_RUN/evidence/`. Each mutation records response headers and body; each observable state records a separately rendered HTML page. `run-notes.txt` records the feature, actor, action, and expected state. `server.log` remains beside the evidence.

Proof must include the action response and resulting page, not only the final page. For session behavior, retain the actor cookie jar and a second render using it. For synchronization, render the room independently for each actor after the mutation. For gameplay, retain JSON action responses plus phase and next-turn pages. Do not use internal setters or test-only endpoints.

The join drive also keeps the host's authenticated SSE request open across the guest mutation and preserves its headers and event body, proving the `connected` and `room-changed` transport contract. The harness still does not execute browser JavaScript, visual layout, clipboard behavior, or prove that `EventSource` invokes SvelteKit invalidation in a real browser; component tests or a browser-capable verification skill are still required when those areas change.

## Cleanup

Stop only the process recorded by this run:

```sh
./.agents/skills/verify-qwixx-online/scripts/control-qwixx cleanup "$QWIXX_VERIFY_RUN"
```

Cleanup validates the recorded process, terminates that PID, and removes only transient PID metadata. It preserves `evidence/`, cookie jars, `server.log`, `room-code.txt`, and `run-notes.txt`. After cleanup, confirm proof still exists:

```sh
test -s "$QWIXX_VERIFY_RUN/evidence/home.html"
find "$QWIXX_VERIFY_RUN/evidence" -type f -maxdepth 1 -print
```

Run cleanup after every failed iteration. Never kill by process name and never delete another run directory.

## Helpers

The executable helper is `scripts/control-qwixx`. Its supported commands are shown by:

```sh
./.agents/skills/verify-qwixx-online/scripts/control-qwixx help
```

`vite.verify.config.ts` aliases the production Supabase runtime to `scripts/verification-runtime.ts` only for this verification process. The helper refuses run directories outside `.verification/qwixx-online/` and refuses to reuse existing run state.
