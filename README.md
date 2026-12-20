# SkyDraft — LoL Macro Scouting & Fearless Draft Manager

Submission prototype for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026**,
**Category 2 (LoL): Macro Scouting & Draft Management System**.
Deadline: **Wed 13 Jan 2027, 02:00 WIB** (12 Jan 11:00 PT). Solo, Indonesia, free.

Coaches lose pre-match prep to spreadsheet chaos: Fearless-draft locks tracked by
hand, comfort picks buried in tabs, macro plans written from memory. SkyDraft puts
the series state in one tested engine:

- **Fearless draft engine** — commit a game and every pick locks for the rest of the
  series; re-picks, bans, role clashes and mirror picks are rejected with reasons.
- **Composition scoring** — synergy/counter tag pairs, early/mid/late power curve,
  and explicit gap flags (no engage, low waveclear, unpeeled scaling carry).
- **Macro plan** — phase-by-phase focus (0–14 / 14–25 / 25+) derived from the curve,
  plus risk lines from the gap analysis.
- **Scouting report** — comfort-pick frequency, win rate and ban suggestions from
  coach-entered match history.

Sample picks are fictional archetypes; coaches enter their own champion names.
No Riot artwork/names/assets are bundled. GRID data is optional per the rules and
is not used. Dependency-free ES modules so judges can run it anywhere.

## Run / test
```sh
python3 -m http.server 8080   # open http://127.0.0.1:8080/
node --test tests/draft.test.mjs   # 4 tests
```

## JetBrains tooling (honest status)
Rules require building with ≥1 JetBrains tool (IDE such as WebStorm, JetBrains Air,
or Junie) and encourage committing `.idea`/`.junie`/`.air` as evidence. This repo
ships `.idea/` project files and `.junie/guidelines.md` prepared for that workflow,
but **no JetBrains session has been run yet**: registrants receive All Products Pack
+ AI Ultimate trial codes by email after Devpost registration, and Junie/WebStorm
activation needs a JetBrains account. The real WebStorm/Junie session (open project,
run tests in IDE, one Junie-assisted change, screenshot) must be completed and
documented in AI_SHOWCASE.md **before** final submission — it is not claimed here.

## Honest limits
Prototype engine + demo UI, fictional sample data, no GRID/live data, no public
repo/demo URL yet, not registered/submitted — see SUBMISSION.md.
