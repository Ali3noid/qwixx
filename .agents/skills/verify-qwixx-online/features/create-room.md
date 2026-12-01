# Create a room

Room creation lets a user choose a nickname, receive a private participant session, and arrive in a newly generated lobby as its host.

## Sub-features

- `create-home` exposes the new-room form on the Qwixx Online home page.
- `create-submit` creates a room with a normalized six-character code.
- `create-session` stores a path-scoped participant credential cookie.
- `create-lobby` renders the host, room code, and disabled start action while alone.

## How to get to it (user POV)

- Open the Qwixx Online home page.
- Enter a nickname under `Nowy pokój` and choose `Utwórz pokój`.

## Driving it with control-qwixx

Preconditions:

- The isolated app is healthy and `doctor` passes.
- The repository is empty.

- **Create.** Run `control-qwixx create "$QWIXX_VERIFY_RUN" host Ada`. The form redirects to `/room/<CODE>`, the code has six supported characters, and the host cookie is scoped to that room.
- **Observe lobby.** Inspect `evidence/host-lobby.html`. It contains `Zbieramy skład.`, `Ada (Ty)`, the generated code, and a disabled `Rozpocznij grę` button.
- **Proof.** Retain `host-create.headers`, `host-create.body`, `host-lobby.html`, `host.cookies`, `room-code.txt`, and the matching `create-room` run note.

## Gotchas

- A redirect alone is insufficient; the authenticated lobby render proves the participant session works.
- Room codes deliberately exclude ambiguous characters; assert the supported alphabet, not any six alphanumeric characters.
- One participant cannot start a game. The disabled button is expected, not a failure.
- The in-memory room disappears when cleanup stops the verification process; evidence must survive independently.
