# QA Checklist -- Detailed Reference

Extended detail for each check category. SKILL.md has the workflow; this has the nuance and the severities.

## Links: What to Actually Check

### Internal links
- Navigate to each. Does it load? Does it land on the right page?
- Check for soft 404s: page loads but shows "not found" content
- Check for redirect chains: link goes to A which redirects to B which redirects to C
- Check that back button works after following the link

### Anchor links
- Click the anchor. Does the page scroll to the right section?
- Does the target element exist? (linkCheck script detects missing targets)
- On long pages, is the scroll position correct? (heading not hidden behind sticky header)

### External links
- Check the status with a signed-out `curl`, outside the browser. A refusal (401, 403, 429) is unknown, not broken
- Check `target="_blank"` has `rel="noopener noreferrer"` (security)
- Flag any external links that look like they should be internal (wrong domain)

### Special cases
- Mailto links: hover to verify the email address looks correct
- Tel links: check the number format
- Download links: note that they exist (don't test download)

## Copy: What Human Eyes Catch That Scripts Miss

The text-scan script catches placeholder patterns and encoding issues. You need to catch:

- **Wrong dates or years** -- "Copyright 2024" when it's 2026; a weekday that doesn't match its date
- **Claims the site contradicts** -- "no cookies" beside a YouTube or X embed
- **Inconsistent brand names** -- "TophamGuerin" vs "Topham Guerin" vs "TG"
- **Broken sentences** -- text cut off mid-thought, missing periods
- **Repeated paragraphs** -- same content block appearing twice
- **Wrong language** -- English page with a paragraph in another language
- **Legal/disclaimer text** -- is it present where expected? (footer, forms)
- **Social proof** -- do testimonials/stats look plausible?

## Forms: The Full Testing Protocol

### Step 1: Discover
Run form-tester.js to get the form inventory.

### Step 2: Check without submitting (every form)
1. Read the required fields and format rules from the script.
2. Type an invalid value ("not-an-email" for email, "abc" for phone or number, "not-a-url" for a URL).
3. Press Tab. Does an error show? Is it specific ("Enter a valid email"), not generic?
4. Read `field.validity.valid` with `javascript_tool`. It sends nothing. Avoid `checkValidity()`: it can trigger the site's own error message.
5. Clear the field.

### Step 3: Submit empty or invalid (only where allowed)
Allowed on localhost, on a staging form that can't reach anyone, or with Ben's yes. Never otherwise.
1. Submit with nothing filled in, then with the invalid values.
2. Does validation stop it? Are all the required fields marked?
3. Screenshot the error state.

### Step 4: Keyboard
Tab through all the fields. Is the order logical, and can you reach the submit button?
Don't press Enter in the last field of a real form: it submits.

### Step 5: Close
Close the form. Is there a cancel button or X? Does it reset when reopened?

**Never submit valid-looking data. You don't know where it goes.**

## Responsive: What Breaks at Each Viewport

### Desktop (1440px) -- baseline
- Everything should look good. This is the "designed-for" width.

### Tablet (768px)
Common breakages:
- Sidebar doesn't collapse or overlaps content
- Table columns get crushed or overflow
- Fixed-width elements overflow their containers
- Font sizes not adjusted (too large or too small)
- Images not scaling (overflowing or pixelated)

### Mobile (375px)
Common breakages:
- Horizontal scroll (most common and most critical)
- Navigation unreachable (no hamburger menu, or hamburger doesn't work)
- Touch targets too small (buttons/links < 44px)
- Text input fields wider than screen
- Modal/popup wider than viewport
- Fixed position elements covering content
- Footer links unreachable

## Interactive Elements: Edge Cases

### Tabs
- Click the already-active tab. Does anything break?
- Are tab contents accessible via keyboard (arrow keys)?
- Do tabs have proper ARIA roles?

### Accordions
- Can multiple sections be open at once, or does opening one close others?
- Is the expanded/collapsed state visually clear?
- Does the accordion animate, or is the transition jarring?

### Modals
- Does clicking outside close the modal? (Expected behavior)
- Does pressing Escape close the modal? (a11y requirement)
- Is focus trapped inside the modal? (a11y requirement)
- Can you scroll the page behind the modal? (Should not be possible)

### Dropdowns
- Does clicking outside close the dropdown?
- Can you search/filter options? (For long lists)
- Does the dropdown overflow the viewport? (Especially near bottom of page)

## Severity for Each Finding

| Check | Critical | Major | Minor | Note |
|-------|----------|-------|-------|------|
| Console | Unhandled exception on load | Other error on load or on interaction | Warnings | |
| Links | | Broken internal link; `href="#"` or `javascript:` on a control | Broken anchor; new-tab link without `rel="noopener"` | |
| Copy | | Placeholder text; garbled characters; empty button, link or heading | Typos; inconsistent capitals | |
| Images | | Broken image | No alt text, or a file name as alt text, on a meaningful image; file over 500KB (speed goes to `/review performance <url>`) | Decorative image without `alt=""` |
| Interactive | | Control does nothing (after a coordinate click too); empty dropdown; tab doesn't switch | Jerky accordion; no hover or focus state | |
| Forms | Submits with required fields empty | No feedback on invalid input | Vague error; odd tab order | |
| Layouts | Unreadable at a size | Sideways scroll | Touch targets under 44px | Small spacing faults |
| Accessibility | | Focus can't be seen; very low contrast | No h1; skipped heading level; "click here" links | |
