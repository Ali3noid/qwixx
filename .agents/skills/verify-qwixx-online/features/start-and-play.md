# Start and play a turn

The host can start a two-player game, both players make the shared white-dice decision, only the active player can make the colored decision, and all participants see the next turn and resulting penalty.

## Sub-features

- `game-start` lets the host start with two or more participants.
- `white-decisions` records one shared-phase decision per participant and waits for all players.
- `colored-authorization` rejects a colored action from the non-active player.
- `turn-advance` applies the active player's pass, penalty, next active player, and new roll.
- `turn-sync` renders the same phase and turn for both participant sessions.

## How to get to it (user POV)

- As host in a lobby with at least two players, choose `Rozpocznij grę`.
- During `Wspólna decyzja`, choose a legal field or `Pasuję` as each player.
- During `Decyzja aktywnego gracza`, the active player chooses a legal field or `Pasuję`.
- Wait for SSE synchronization to update the room automatically; refresh manually only as a recovery action.

## Driving it with control-qwixx

Preconditions:

- `doctor` passes.
- The host created a room and the guest joined it.
- Both actor cookie jars are present.

- **Play one full turn.** Run `control-qwixx play-turn "$QWIXX_VERIFY_RUN" host guest`. The start form redirects to the room, and both initial pages show `Tura 1` and `Wspólna decyzja`.
- **Shared decisions.** The command submits `PASS_WHITE` first as host and then as guest. The host's intermediate page says its decision is saved; after the guest decision, the rendered page says `Decyzja aktywnego gracza`.
- **Authorization.** The guest's attempted `PASS_COLOR` returns HTTP 409 because the guest is not active. `guest-illegal-color.body` contains the engine rejection.
- **Advance.** The host submits `PASS_COLOR`. Both separately rendered pages show `Tura 2`, `Wspólna decyzja`, and score `-5` for the host because the active player marked no fields. The authenticated SSE transport itself is proven by the preceding join drive.
- **Proof.** Retain start headers, both initial game pages, all JSON action responses, the intermediate waiting page, colored-phase page, illegal-action response, and both turn-2 pages.

## Gotchas

- Dice are cryptographically random in the room service, so this recipe uses passes and phase labels rather than assuming legal mark values.
- `PASS_WHITE` succeeds for both players, but the phase changes only after the second response.
- The guest's unauthorized colored decision is an engine-domain conflict (409), not an authentication failure (401).
- This recipe proves one ordinary turn. Row locks and game completion require deterministic engine tests because random live dice cannot reliably reach them.
