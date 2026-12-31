# Just Change · Playtest Arcade

A playtest hub for every game and prototype in the Just Change strand of SurvivingSOGICE. It exists so each game can be played, checked and validated in one place. It is not the public project site.

- `index.html`: the hub. Games are shelved by when they were made, each with a status label, dates, the AI tools used, and its source.
- `games/<id>/`: playable copies, made on 24 Dec 2026. Games that already have their own GitHub Pages site are **linked, not copied**.
- Record verdicts and reviews in the project atlas (claude.ai artifact "Just Change project atlas"). Each card names its atlas card.

Run it locally, from this folder:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/.

## Status labels

| Label | Meaning |
|---|---|
| Live | Its own GitHub Pages site; that is the current home. |
| Copy here | A playable copy in `games/`. |
| Known issues | A playable copy with a flagged problem (see below). |
| Needs build | Source only, not playable yet. |
| Held back | Deliberately left out until decided. |
| Page missing | The expected Pages URL returns 404. |

## How the copies were made

- Copied from the source folders with `rsync`, leaving out `.git`, `node_modules`, `.DS_Store`, `.claude`, `*.md`, `*.rtf`. **The source folders were not changed.**
- Single-file games were saved as `games/<id>/index.html`.
- The seven Arena.ai exports (Containment Protocol, Lamb's Dig, Pride Always Wins, Pride Patrol, Protect From Them, RECLAIM, Still Here) were source-only zips. They were built with `npx vite build --base ./`, and only the built files are here.

### Edits made to copies only

- `tap-tap-change/levels/*.html`: songs now load from `../songs/` (the five Test Songs mp3s are in `tap-tap-change/songs/`).
- `switch-up/*.html`: song path points to `switch-up.ogg`; the back link points to the arcade's own `index.html`.
- `sogice-atlas/index.html`, `lambs-dig/index.html`: root paths (`/assets/`, `/images/`) changed to relative (`./`) so they work under a Pages subfolder.

### Left out of copies

- `garden-gate`: `assets/Older`, two ChatGPT image drafts, `HUD kit.png`.
- `bloom` and `too-much-to-affirm`: duplicate audio files.
- `the-assessment`: the `v2` folder, PDFs, text dumps, and the book scans (see below).
- `sissy`: screenshots, Python scripts, `chip-study/Paper-tests.pdf`, and the saved third-party source pages in `chip-study/sources` and `zap-study/sources`. As a result, **one link in `sissy/hetero-royale/casino.js` (to `../chip-study/sources/CNN.html`) goes nowhere.** Point it at the original article URL, or restore the file if rights allow.
- `seedbed`: `Occupant` (the second piece in `Free_SOGICE`) is not included yet.
- `the-assessment` also excluded `supermarkitdown`.

## Decisions recorded (24 Dec 2026)

1. **The Assessment**: the Cohen book scans were removed from this copy and replaced by a citation, a paraphrase of the page and a drawing after it (your choice: "replace with a citation and paraphrase"). The original folder still holds them.
2. **WebSOGICE, Tend and YOUR UPDATE HAS FAILED** are separate projects, not Just Change, so they are not in the arcade (nor YUHF's August WebXR trials, LambyOS, or the two works made for those trials: Fragments of SOGICE, `Fragments_SOGICE`, and The Diptych, `UnTuned`, taken out on 25 Dec). Lamby, a YUHF character, appears in Lambie Law and Lamb's Dig.
3. **Public address**: the arcade is public on GitHub Pages. The hub carries `noindex`; the game pages do not.
4. **Remote audio**: several games stream music from the public `sergioroxo/Just-Change` repository, which must stay public.
5. **Where To?**: the live build is from 18 Dec, with 28 uncommitted local changes.
6. **Dates and tools** were checked against the claude.ai export, the Codex and Claude Code logs and the YUHF archive. ZAP!, The Cost of Amen and Who Wants were designed in claude.ai.
7. **Turn For Me**: the song was made in Suno on 17 March 2025 (your check), not 2024.
8. **Variants added after a full folder recheck**: `games/come-home-early/` (the first two-act Come Home, `New Restructuring Ideas/Games to be Made/Come Home`), `games/too-much-to-affirm/keep-the-peace/` (the ChatGPT redesign, `…/Too Much To Affirm/ChatGPT`, without its .rtf, .lrc and spec), and `games/the-assessment-v2/` (Protocol Tennis, built with `vite build --base ./` from `…/Slip Ideas/Level 14B-v2 - The Assessment`; its dossier paraphrases Cohen and has no scans).
9. **Tap Tap Change plays v10** (your playtest, 25 Dec: "Play isn't the latest version"). `games/tap-tap-change-v10/` is copied from `Whispering/TapTapChange/TapTapChange_v10/taptapchange-game` (2 Jun, 10:49). Only Clay and Soul are playable in v10; the earlier five-song build stays as a variant.
10. **Journey to Wholeness has all three versions** (26 Dec, your yes). The game was organized into `Whispering/03-games/journey-to-wholeness/versions/`. `games/journey-to-wholeness/` stays v3, the 3D Youth Hall (30 Nov; it needs an internet connection for Three.js). `games/journey-to-wholeness-v1/` (Dialogue CD-ROM) and `games/journey-to-wholeness-v2/` (Adventure), both 29 Nov, are byte-identical copies of the version files. They were made in a ChatGPT conversation in the Codex Desktop app; the model is unknown. History: `Whispering/_registry/games/journey-to-wholeness/dossier.md`.
11. **Turn For Me has its milestones** (27 Dec, your yes). `games/turn-for-me/` stays the current version (Audit Pass 1, 19 Sep). Six dated buttons open earlier versions. Each is a byte-identical copy of the version file named in `Whispering/03-games/turn-for-me/README.md`:
    - `games/turn-for-me-mvp/`: the MVP prototype, 21 Mar, Microsoft 365 Copilot. It was downloaded from the Copilot chat on 27 Dec.
    - `games/turn-for-me-holy-swipe/`: Holy Swipe, 30 Mar, Codex gpt-5.4.
    - `games/turn-for-me-bus/`: Bus, 30 Mar, Codex gpt-5.4.
    - `games/turn-for-me-claude-code/`: the Claude Code pass, 4 Apr, model unknown.
    - `games/turn-for-me-v5/`: v5, 6 Apr, GitHub Copilot CLI with Claude Sonnet 4.5.
    - `games/turn-for-me-dynamic-pacing/`: dynamic pacing, 7 Apr, tool unknown.

    History: `Whispering/_registry/games/turn-for-me/dossier.md`.
12. **ZAP! has its earlier versions** (29 Dec, your yes). Play still opens the current version on Just-Change-Star (26 May, commit bd73821). Seven dated buttons open earlier versions. Each is a byte-identical copy of the version file listed in `Whispering/03-games/zap/README.md`. The copies sit directly in `games/`, not in folders, so the builds' own "← ARCADE" link and Esc key (`../index.html`) lead back to this hub:
    - `games/zap-v11.html`: the first HTML, the overworld plus ZAP! with the song, 19 Mar, claude.ai (model not recorded).
    - `games/zap-v11-overnight.html`: v11 tuned overnight, the last of its 15 states (20 Mar, 02:14), claude.ai (model not recorded).
    - `games/zap-v12.html`: v12, the Restoration Springs overworld with ZAP!, 28 Mar, Claude app (model unknown).
    - `games/zap-standalone.html`: standalone ZAP! for the new overworld hub, 25 Apr, Codex gpt-5.5.
    - `games/zap-sogicefy.html`: ZAP! in the SOGICEfy arcade, 16 May, Claude (model not recorded). Its "← ARCADE" link and Esc point to `../arcade.html`, which is not in this repo.
    - `games/zap-conference.html`: the conference edition, 26 May (commit b044c4b), Claude Code with Claude Sonnet 4.6.
    - `games/zap-drag-to-aim.html`: drag-to-aim on phones, 26 May (commit 5a94154), Claude Code with Claude Sonnet 4.6.

    The first three open on an overworld map: walk to the Testing Lab and press Enter. Builds before 26 May have no touch controls in ZAP!. From the standalone on, finishing a run saves to the same browser storage as the live ZAP! (`justChange.progress`). Copilot's 19 Mar shell is not here: it is an empty page, not a playable version. On 30 Dec (your request) the card's dates became 19 Mar – 26 May 2026, the span of its versions, and its tools line now names every tool that made one. History: `Whispering/_registry/games/zap/dossier.md`.
13. **The Cost of Amen has its earlier versions** (31 Dec, your yes). Play still opens the current version on Just-Change-Star (26 May, commit 19d2493). Six dated buttons open earlier versions. Each is a byte-identical copy of the version file listed in `Whispering/03-games/cost-of-amen/README.md`. As for ZAP!, the copies sit directly in `games/`, so the 26 May builds' "← ARCADE" link and end-screen RETURN TO MAP (`../index.html`) lead back to this hub:
    - `games/cost-of-amen-first-build.html`: the first build, 29 Mar, Claude app (Claude Code per claude.ai's hand-off; model unknown). Its RETURN TO MAP is a placeholder that only shows "Loading overworld…".
    - `games/cost-of-amen-hub.html`: the overworld hub copy, 25 Apr, Codex gpt-5.5. RETURN TO MAP opens this hub.
    - `games/cost-of-amen-sogicefy.html`: the SOGICEfy arcade copy, 16 May, Claude (model not recorded). Its "← ARCADE" link and RETURN TO MAP point to `../arcade.html`, which is not in this repo.
    - `games/cost-of-amen-conference.html`: the conference edition, 26 May (commit b044c4b), Claude Code with Claude Sonnet 4.6.
    - `games/cost-of-amen-mobile-scaling.html`: smaller cards on phones, 26 May (commit 5a94154), Claude Code with Claude Sonnet 4.6.
    - `games/cost-of-amen-safe-area.html`: phone safe areas, and the candle moved off the cards on phones, 26 May (commit bd73821), Claude Code with Claude Sonnet 4.6.

    The 52 cards are the same in every version. From the hub copy on, finishing a run saves to the same browser storage as the live game (`justChange.progress`). The card's dates became 28 Mar – 26 May 2026 (claude.ai's spec to the last commit; the old "26 May – 2 Jun" spanned the conference session), and its tools line now names every tool that made a version. History: `Whispering/_registry/games/cost-of-amen/dossier.md`.

14. **Fruit Pie Fury has its first build** (31 Dec, your yes). Play still opens the live site, `sergioroxo.github.io/fruit-pie/` (26 May, commit a12181a), because the current build is 644 MB. One dated button opens `games/fruit-pie-first-build/index.html`: the first build, 14 May 2026, Codex gpt-5.5, written from the Codex app's first working-tree snapshot (git tree 5c8a1529ad) to `Whispering/03-games/fruit-pie-fury/versions/2026-05-14-codex-gpt-5.5-first-build/dist/`. The copy differs from that build in one way: its `index.html` loaded `/assets/…` from the site root, and the two paths now read `./assets/…`. The JS, the CSS and `docs/` are byte-identical. The 18 May build (111 MB) is not copied. The card's tools line now names Codex gpt-5.5 as the builder; Claude Code (Sonnet 4.6) only reviewed the game. History: `Whispering/_registry/games/fruit-pie-fury/dossier.md`.

## Not yet in the arcade

- Fruit Pie Fury's current build: it is 644 MB, so Play links the live site. Only the 14 May first build is copied here.
- Concept bank games (December): concepts only, tracked in the atlas.
