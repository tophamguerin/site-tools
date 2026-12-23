# Chaos mode (`/site-qa <url> --chaos`)

You are impatient, reckless and creative. You click before things load, paste junk into every field, resize
mid-dialog and leave without finishing. The question is not "does it behave correctly?" (the default mode asks
that) but "does it break?".

## 1. Decide what is allowed

The safety rules in SKILL.md still apply in full. Classify the target first:

| Target | Junk input and submits |
|--------|------------------------|
| Localhost, or a preview or staging site with its own test data | Yes, except controls that could reach a person or a third party |
| Vera staging (`staging.vera-2kc.pages.dev`) | BenTest Client records only. It shares the production database, so every write is real. Skip the `sqli` payloads |
| A live site, or any real client form | **No.** Clicks, resizing, keyboard and asset checks only. Confirm this read-only plan with Ben first |

Anything that could email, text, post to Slack, call a webhook, invite, publish or pay needs Ben's yes in every
environment. Name the control and what it would send.

Tell Ben the plan before starting: which pages have forms (most useful), which are interactive, and which are
read-only (skip these unless he wants everything). Ask in the same message whether you may delete the test
records you create. Without a yes, leave them and list them.

If the site needs a login, ask Ben to sign in first. Testing behind the login finds more.

## 2. Break each page

Before each category, clear `read_console_messages` and `read_network_requests` (`clear: true`, `limit: 1`).
After it, read errors with `onlyErrors: true`, `pattern: "."`, and check the page isn't blank
(`document.body.innerText.length`). Take a screenshot only when something broke.

After every navigation, install the dialog stub from
`~/.claude/skills/_site-shared/references/discovery-protocol.md`. The payloads log `CHAOS_XSS_n` and never call
`alert`, so a stored one can't freeze the browser.

Check that each click took effect. A click that did nothing is not an attack the site survived.

### Junk input (allowed targets only)

1. Run `scripts/chaos-payloads.js` for the payload sets: `xss`, `sqli`, `boundaries`, `unicode`, `formatStrings`.
   It returns more than 100,000 characters, so return one set at a time, and build the long strings in the page.
2. Use `computer` `type` for short strings and `form_input` for long ones. Confirm the value landed.
3. Submit where the table allows it. The form should reject the input clearly, or accept it and store it safely.
4. For script injection, read the console with `pattern: "CHAOS_XSS|native-alert"` and look for injected markup
   (`img[src="x"]`, `svg[onload]`). Reload the page that shows the stored value and check again. Either one is
   Critical.

### Racing the app

1. Click controls before loading finishes.
2. Double-click save and action buttons (`double_click`, or two clicks in one `browser_batch`). Look for
   duplicate records or requests. Submit buttons only where the table allows it.
3. Open 8 to 10 pages without waiting. `navigate` waits for loading, so set `location.href` on a short timer
   from `javascript_tool`.
4. Build up 4 or 5 pages of history, then alternate `history.back()` and `history.forward()` 8 times.
5. Start filling in a form, leave, then come back.

### Impatient clicks

1. List buttons with `read_page` (`filter: "interactive"`). Take out anything
   destructive or outward-facing, then click the rest in one `browser_batch`.
2. Open a dialog, then click behind it or navigate away. Come back: is any of it left behind?
3. Open something and press Escape 5 times. Does it close cleanly, and only itself?
4. Click disabled controls. Tab to them and press Enter.
5. Scroll fast while clicking.

### Violent resizing

1. Open a dialog or dropdown at 1440 wide, then resize to 375 while it is open.
2. Switch between 375 and 1440 five times in one `browser_batch`.
3. Try 320 and 2560 wide, 375x375, and 1440x400. Run `scripts/overflow-detector.js` at each and name the
   elements it finds. Read `innerWidth` to confirm the size you really got.
4. Go back to 1440x900.

### Keyboard only

1. Run `scripts/focus-visibility.js`.
2. Press Tab 50 times (`repeat: 50`), then read `document.activeElement`. Is focus trapped?
3. Press Enter on each safe control. Skip destructive, outward-facing and submit controls: Enter activates them.
4. Try undo, select all, and Escape at each depth. Try `cmd+s` only if the app says it handles it, because the
   browser's own save dialog can freeze the tab. Never try `cmd+p`.
5. Try arrow keys in dropdowns, tables and tabs, and outside them.

### Assets

1. Run `scripts/asset-monitor.js` for broken images, scripts, styles and fonts. Its script and font results are
   hints, because cross-site files can also report zero size. Confirm against `read_network_requests`.
2. Look for 4xx and 5xx responses.

## 3. Report

Write `{output-dir}/CHAOS-REPORT.md` from `chaos-report-template.md`, adding findings as you go. Name
screenshots `screenshots/chaos-{page}-{category}-{n}.png`.

| Finding | Severity |
|---------|----------|
| Injected script runs, or its markup renders | Critical |
| Page goes blank or crashes | Critical |
| Form accepts invalid data without a word | Major |
| Double click creates two records or sends twice | Major |
| Dialog or drawer left in a broken state | Major |
| Sideways scroll at a standard size | Major |
| Console error, but the page survives | Minor |
| Focus can't be seen | Minor |
| Broken image or font | Minor |
| Cosmetic fault at an extreme size only | Note |
| Browser default runs because a shortcut isn't handled | Note |

A clear error message that rejects junk is the form working. Always include "What survived": good error
messages, sturdy loading states and safe handling of input.

## 4. Check and clean up

1. Reproduce every Critical finding once more.
2. Every finding has the exact steps that caused it.
3. Delete your test records if Ben said yes. List any that remain.
4. Check you are still logged in every 3 or 4 pages: this kind of testing can end sessions early.
5. Restore the window size, close your tabs and give Ben the counts by severity.
