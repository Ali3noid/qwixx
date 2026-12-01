# Qwixx Online verification map

This directory is the maintained source for verifying Qwixx Online's user-facing multiplayer behavior. Read this index before driving the app, then follow every relevant feature recipe.

## Baseline preconditions

- Start a skill-owned instance with an empty in-memory repository and a unique run directory and port.
- Run `control-qwixx doctor` and require the expected Qwixx home page and both entry forms.
- Never drive an instance not started by the current verification run.
- Use a distinct actor name for each participant cookie jar.
- Create a fresh room for each independent journey because room state is intentionally ephemeral.

## Driving conventions

- Start each recipe from the baseline state unless its preconditions say otherwise.
- Use `create`, `join-code` or `join-link`, `rejoin`, and `play-turn` exactly as documented in the skill.
- Treat rendered Polish labels as user-visible assertions and HTTP statuses as transport evidence.
- Preserve response bodies, independently rendered state pages, cookie jars, and run notes.
- Run doctor again after any failed or surprising drive before continuing.

## Proof and skip reporting

- Record the feature ID, actor, action, expected state, and result in `run-notes.txt`.
- Pair every mutation response with a subsequent read-only room render.
- Prove synchronization from the other participant's cookie jar, not by reusing the mutating actor's response.
- Report JavaScript-only or visual behavior as untested; an HTTP render is not proof of browser hydration, polling cadence, layout, or clipboard behavior.
- Report an unreachable path with the attempted command and unmet prerequisite.

## Feature entry contract

Each feature file describes user behavior with exactly four H2 sections: `Sub-features`, `How to get to it (user POV)`, `Driving it with control-qwixx`, and `Gotchas`. Commands and observable results are the maintained contract.

## Features

- [Create a room](./create-room.md) covers host creation, participant session cookie, generated code, and lobby rendering.
- [Join and return to a room](./join-and-rejoin.md) covers code and invitation entry points, lobby synchronization, and cookie-based re-entry.
- [Start and play a turn](./start-and-play.md) covers host-only start, shared decisions, action authorization, phase change, penalty, and next-turn synchronization.
