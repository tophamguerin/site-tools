# Project: site-tools

<!-- CLAUDE: Read this file + recent session files before starting work -->

## Overview

A suite of Claude Code skills for auditing and cloning any website with Claude in Chrome. In use: site-qa (with `--chaos`) and site-geo, sharing `_site-shared/`. Since 23 Dec 2026 site-chaos is part of site-qa, site-performance is `/review performance` in claude-config, and site-archive and site-docs are retired. Their folders stay here for reference and are not linked. site-clone is run from this repo.

## Architecture & Decisions

- **Skill pattern**: YAML frontmatter + markdown body + `scripts/` (JS for evaluate_script) + `references/` (prose guides, templates)
- **Script convention**: Self-contained `const fn = () => {...}` with eslint-disable, structured return `{ url, ..., summary }`, dedup via Set, safe `.slice()` serialization
- **Shared infra**: `_site-shared/scripts/` (nav-discovery, interactive-elements, link-check, console-monitor) + `_site-shared/references/` (discovery-protocol, chrome-mcp-patterns, viewport-presets, setup-guide, severity-definitions)
- **Symlink deployment**: Skills in use are symlinked from `~/GitHub/site-tools/$skill` to `~/.claude/skills/$skill`
- **4-state workflows**: Each skill follows ORIENT/discovery -> skill-specific audit -> report/assemble -> verify pattern
- **canvas-annotate deferred**: Dropped from site-docs v1 due to base64 payload size limits through evaluate_script. CSS-only annotations for now. See site-docs/PLAN.md Parking Lot.

## Task Tracker

### Active
- [ ] Run site-qa and site-geo once each in Claude in Chrome after the Dec 2026 rewrite

## Knowledge Base

- console-monitor.js has install/retrieve (not install/remove) — css-annotate.js introduced a new "apply/remove" pattern
- discovery-protocol.md has 3 phases; site-archive/SKILL.md has 4 states. Don't conflate them.
- This repo does not sync itself: `git pull` it on each Mac
