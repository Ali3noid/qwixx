# AGENTS.md — Qwixx AI

## Project goal
Maintain a correct, deterministic Classic Qwixx engine and the existing SvelteKit multiplayer web UI, then build a fast simulation environment for comparing Random, Heuristic, Monte Carlo, and reinforcement-learning agents. Additional rulesets come later. Prefer small, maintainable solutions over speculative abstractions.

## Sources of truth
- Read `docs/GAME_RULES.md` before changing gameplay rules, scoring, turn flow, or termination.
- Read `docs/ARCHITECTURE.md` before changing module boundaries, APIs, simulation, or RL design.
- Read `docs/MULTIPLAYER.md` before changing the web UI, room lifecycle, persistence, polling, or multiplayer behavior.
- If documents are ambiguous or contradictory, identify the issue and ask for a decision. Do not silently invent a rule.
- Classic Qwixx is the only implemented ruleset in the MVP. Keep a ruleset identifier/version where the architecture requires it; do not implement a generic plugin system or hypothetical expansions.

## Engineering boundaries
- The game engine is pure TypeScript, independent of UI, database, HTTP, and agent implementations.
- The engine owns legal actions, state transitions, scoring, row locks, and game termination. Do not duplicate these rules in UI or AI agents.
- State transitions must be deterministic given a state and an explicit action/dice result. Keep randomness outside the state reducer; support seeded simulations.
- Do not mutate input state. Reject illegal actions explicitly instead of silently fixing them.
- Agents may choose only from legal actions and must not access future dice rolls or otherwise unavailable information.
- Keep the implementation minimal. Avoid premature microservices, databases, frameworks, or generic ruleset abstractions.

## Implementation workflow
1. Inspect relevant code, documentation, and tests before editing.
2. Make the smallest coherent change for the requested task; do not implement unrelated milestones.
3. Add or update Vitest tests for changed engine behavior, including edge cases and invariants.
4. Run relevant tests and TypeScript checks. Report the exact commands and outcomes.
5. Discover and run every applicable Verification Skill according to its `SKILL.md`; follow the Verification Workflow below.
6. If tests fail, diagnose the cause. Never weaken assertions or change game rules merely to obtain a green result.
7. Finish with a concise summary: files changed, behavior implemented, verification performed, unresolved issues, and any skipped checks.

## Verification workflow

After completing an implementation, review the changed application areas and discover the available Verification Skills that cover them. Automatically run every applicable skill without waiting for an additional user request; when several features are affected, run all skills needed to cover them. Use only the isolated local or test environment required by each skill, never production services or a production database. Do not remove or weaken existing test-environment safeguards.

After a functional change, also check whether each related Verification Skill remains current. If the interface, user flow, or test-data setup changed, determine whether its verification instructions, feature map, or harness need updating.

- For engine changes, prioritize unit tests and property/invariant tests. Cover scoring, legal action generation, ordering of marks, row locks, simultaneous white-dice decisions, active-player colored decisions, penalties, and end conditions as applicable.
- For SvelteKit UI and multiplayer changes, use component and integration tests plus Playwright-based Verification Skills or manual browser verification for affected end-to-end user flows.
- For simulations, use fixed seeds and record ruleset and agent versions where practical so runs can be reproduced.
- For documentation-only or comment-only changes, skip E2E verification and state that it was skipped in the final report.
- If no suitable Verification Skill exists, do not create one automatically. Report the coverage gap, perform thorough manual verification of the affected user flows when feasible, and propose using P-Stack `create-verification-skill`.
- If verification fails, diagnose the cause. Do not change expected results merely because a test stopped passing. When the failure is a product regression, fix the implementation and rerun the relevant verification; never weaken assertions or skip tests to obtain a pass.
- Update a Verification Skill only when the changed behavior is intentional and required by the task. If that intent is ambiguous, report the discrepancy instead of modifying the skill or its tests automatically.
- When a Verification Skill needs an update, use P-Stack `maintain-verification-skill` and follow its edit-scope and verification instructions. After updating the skill, rerun its complete verification pass.
- Preserve evidence and reports from the verification workflow. Report the Verification Skills run, each `PASS`, `FAIL`, or `BLOCKED` result, report and screenshot locations, and any areas left untested. Also state whether any Verification Skills were updated and why. Never claim a change is verified when its tests were not run; clearly label unrun checks and blockers.

Manual verification must cover affected user flows not exercised by a Verification Skill, including room creation, joining and rejoining, polling and synchronization, legal game actions, penalties, row locks, and game completion when relevant.

## Review and maintenance
- The user may invoke Air's **Review with Gemini** on the diff for independent review. Treat review comments as hypotheses: verify each against code, requirements, and tests before changing anything.
- Do not automatically commit, push, open a PR, or merge unless explicitly requested.

## Current scope boundaries
- Classic Qwixx is the only supported ruleset; do not add hypothetical ruleset abstractions or expansions without a specific request.
- Keep the existing SvelteKit and Supabase multiplayer layers separate from engine rules and preserve the server as the authority for dice rolls and state transitions.
- Do not add Python, PyTorch, or an RL training pipeline unless explicitly requested.
