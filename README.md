# Site Tools

A suite of Claude Code skills for auditing any website. No backend access needed -- just point at a URL and go.

| Skill | Command | What it does |
|-------|---------|-------------|
| **Site QA** | `/site-qa <url>` | Checks every link, line of text, form, layout and console error. Writes a structured bug report. |
| **Site QA, chaos mode** | `/site-qa <url> --chaos` | Tries to break the site: junk input, double clicks, violent resizing. For localhost and staging; read-only on live sites. |
| **Site GEO** | `/site-geo <url>` | Scores AI search visibility: meta tags, schema, content, crawler access and raw HTML. |
| **Site Clone** | `/site-clone <url> [dir]` | Rebuilds a website as a Next.js project: design tokens, assets, sections, parallel builders. |

All three skills share infrastructure (`_site-shared/`) for site discovery, Chrome browser control patterns, and consistent output formats.

For speed tests, use `/review performance <url>` in claude-config.

## Setup

1. Install [Claude Code](https://claude.ai/code) and the **Claude in Chrome** extension. `site-qa` and `site-geo`
   need nothing else. `site-clone` still needs the `chrome-devtools` server (`npx chrome-devtools-mcp@latest`).
2. Clone this repo next to claude-config, which links to the skills it uses:

```bash
git clone https://github.com/tophamguerin/site-tools.git ~/GitHub/site-tools
```

3. Without claude-config, link them yourself:

```bash
mkdir -p ~/.claude/skills
for skill in _site-shared site-clone site-qa site-geo; do
  ln -sfn ~/GitHub/site-tools/$skill ~/.claude/skills/$skill
done
```

4. Start a new session and type `/site-qa`. Troubleshooting is in `_site-shared/references/setup-guide.md`.

## Usage

```bash
/site-qa https://example.com
/site-qa https://staging.example.com --chaos
/site-geo https://example.com
/site-clone https://example.com my-clone
```

| Skill | Output |
|-------|--------|
| site-qa | `QA-REPORT.md`: findings by page and severity, with screenshots |
| site-qa `--chaos` | `CHAOS-REPORT.md`: what broke, how to repeat it, and what survived |
| site-geo | `GEO-REPORT.md`: page scores and a site score |
| site-clone | A working Next.js project |

### Authenticated sites

If the site requires login (staging environments, CMS admin panels), the skill will detect the auth wall and ask you to log in manually in the Chrome browser. Once you confirm, it continues.

## How it works

```
_site-shared/              Shared infrastructure (not a skill itself)
  scripts/                 Browser automation scripts (nav discovery, link checking, etc.)
  references/              Shared docs (safety rules, viewport presets, setup guide)

site-qa/                   QA skill, default and chaos modes
  SKILL.md                 Main instructions
  scripts/                 Forms, text, images, overflow, focus, assets, chaos payloads
  references/              Checklist, chaos method, two report templates

site-geo/                  AI search skill
  SKILL.md                 Main instructions
  scripts/                 Schema entity-spine detector
  references/              Quick checklist

site-clone/                Website cloner skill
  SKILL.md                 Main instructions
  scripts/                 Design tokens, asset discovery, section map, behavior sweep
  references/              Component spec template, project scaffold
```

## Contributing

These skills improve through use. After running an audit, if you notice:
- A check that should exist but doesn't
- A false positive pattern
- A missing severity classification

Add it to the relevant skill's Gotchas section or `_site-shared/references/`.
