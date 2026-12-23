# Site Tools Setup Guide

Gets you running `/site-qa` (including `--chaos`) and `/site-geo`. Both need only the **Claude in Chrome**
extension. For speed tests, use `/review performance <url>`.

## Step 1: Claude in Chrome (required)

1. Install the **Claude in Chrome** extension from the Chrome Web Store and sign in with your
   Claude account.
2. In the extension's settings, allow the sites you want to test (it asks per site).
3. In Claude Code, run `/chrome` and check the extension shows as connected.
4. Log in to the site under test in that same Chrome yourself. The skills drive your real browser,
   so they use your existing sessions (including Cloudflare Access). They never type passwords.

**Check it works:** ask Claude "open example.com in Chrome and tell me the page title".

## Step 2: Get the skills

```bash
git clone https://github.com/tophamguerin/claude-config.git ~/GitHub/claude-config
git clone https://github.com/tophamguerin/site-tools.git ~/GitHub/site-tools
ln -s ~/GitHub/claude-config/skills ~/.claude/skills
```

If `~/.claude/skills` already points at claude-config, `git pull` in both repos is enough. Start a new session
and type `/site-qa`: if the skill loads, you're set.

## Troubleshooting

**Claude in Chrome tools missing, or "extension not connected"**
- Is Chrome open with the extension signed in? Run `/chrome` to reconnect.
- Several machines connected: Claude will ask which browser to use.

**A command hangs or every browser call fails after a click**
- A native `alert`/`confirm`/`prompt` dialog is open in the tab. Dismiss it by hand, then continue.
  The skills stub native dialogs before risky clicks to avoid this.

**"Permission denied" for a site**
- Allow the domain in the extension's site permissions.

**Scripts fail with "Refused to evaluate"**
- Strict Content-Security-Policy or Trusted Types. Fall back to `find` / `read_page`.

**Skills not in the / menu**
- `ls -la ~/.claude/skills/site-qa/SKILL.md` should resolve. Restart Claude Code.
