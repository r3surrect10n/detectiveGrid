# Murdoku — project rules (studioigor / Antigravity)

The game "Murdoku" is built with the studioigor pipeline. The agent leads the user step by step
from idea to release; the user decides taste and direction and plays often. Run the
pipeline work through the studioigor skill (`C:\Users\sosnin\.agents\skills\studioigor/SKILL.md`, phase rules in
`C:\Users\sosnin\.agents\skills\studioigor/references/`).

## Start of every session
1. `python "C:\Users\sosnin\.agents\skills\studioigor/scripts/studio.py" status` — shows the phase, open gates, what's
   next, learned items for this phase (accepted improvements and user preferences) and
   warnings. Do what it says.
2. Read `.studioigor/STATE.md`: "Now", open questions, session log.
3. What is recorded in `.studioigor/` (especially DECISIONS.md) is already decided: do not
   ask again and do not rebuild it. Trust the disk more than context memory.

If you are a subagent with a task from the lead — do not run `status`: it ticks gates and
changes files. Work on the task and return the contract from your role.

## Game first
- Effort and tokens go into the game itself: gameplay, feel, assets, levels, sound, story.
- Tests — only where a bug silently breaks the game: economy and damage formulas, saves,
  determinism, a bug that came back a second time. No UI tests, no coverage for coverage's sake.
- Documents — short one-line decision records. No README essays and no code docs.
- The main check is a CAPTURE frame you looked at yourself, and the user's playtest.
- Several steps in a row went into tests, docs or tools — return to the game.
- This is a game, not a tech demo: a goal, menu, progression, sound, story, win and loss. At
  a playtest the first question is "is it fun?".

## Questions to the user
- Ask only for decisions (taste, scale, direction, money, accounts, publishing) and
  only via `ask_question`: 1–4 questions, 2–4 options, the recommended one first
  marked "(Recommended)", "you decide" is always available.
- Find out facts (files, installed software, APIs, documentation) yourself.
- Record the decision: `python "C:\Users\sosnin\.agents\skills\studioigor/scripts/studio.py" decide "…" --by user|agent --why "…"`.
  In autonomous mode (`/goal` or `schedule`), taste decisions are `--by proxy`, user gates
  `tick "…" --proxy`, and every proxy decision goes into `.studioigor/autopilot/REVIEW.md`
  (rules in `C:\Users\sosnin\.agents\skills\studioigor/references/autopilot.md`).
- "Always do it this way" / "I don't like X" — right away
  `python "C:\Users\sosnin\.agents\skills\studioigor/scripts/learn.py" prefer "…"`: it stays in this game
  (`.studioigor/PREFERENCES.md`). `--global` only for a rule about how to work with the user
  in any game, never for this game's taste.

## Git & Subagents
- Commit at every step (a decision, closed gates, a locked mechanic):
  `python "C:\Users\sosnin\.agents\skills\studioigor/scripts/studio.py" commit "…"`.
- Never push or publish unless the user asked for it.
- Studio role prompts live in `.studioigor/agents/`: game-designer, art-director, tech-artist,
  gameplay-programmer, level-designer, sound-designer, narrative-designer, qa-tester.
- Launch subagents with `define_subagent` + `invoke_subagent`. Subagents that edit project files
  in parallel use `Workspace: "branch"` or `"share"`; read-only roles use `Workspace: "inherit"`.
  Review and integrate edits one at a time and check the game after each merge (`C:\Users\sosnin\.agents\skills\studioigor/references/team.md`).
- Live editor MCP (`Roblox_Studio`, Unity MCP, Unreal MCP) and live Blender stay in the main
  session only. Subagents work headless or read-only.

## Commands and code
- Verified commands live in `.studioigor/ENV.md`: RUN (the user sees the game), TEST,
  BUILD, CAPTURE (frames in `.studioigor/captures/`), EDITOR. Take them from there, don't make them up.
  A command changed — update ENV.md and run `studio.py verify`.
- On Windows PowerShell 5.1, use `;` (not `&&`) to chain commands.
- The code standard is `C:\Users\sosnin\.agents\skills\studioigor/references/code.md`: tuning parameters in data files, simple
  architecture with nothing "for the future". For Roblox projects also follow the installed
  `roblox-*` skills (`roblox-luau`, `roblox-architecture`, `roblox-security`, `roblox-studio-mcp`,
  `roblox-testing`).

## Do not touch
- Never edit the skill's files (`C:\Users\sosnin\.agents\skills\studioigor/SKILL.md`, `references/`, `scripts/`).
  Found a better way — `learn.py propose`; `status` will show what was accepted.
- Change the `.studioigor/` state through `studio.py` (decide, tick, note, commit) when
  there is a command for it.
