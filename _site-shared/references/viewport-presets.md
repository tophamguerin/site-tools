# Viewport Presets

## Standard Presets

| Name | Width | Height | Use |
|------|-------|--------|-----|
| Desktop HD | 1920 | 1080 | Large monitors |
| Desktop | 1440 | 900 | **Default** |
| Laptop | 1280 | 800 | Small laptops |
| Tablet landscape | 1024 | 768 | iPad on its side |
| Tablet portrait | 768 | 1024 | **Default tablet** |
| Mobile large | 428 | 926 | Large phones |
| Mobile | 375 | 812 | **Default mobile** |
| Mobile small | 320 | 568 | Oldest small phones |

Set each with `resize_window` (`width`, `height`, `tabId`), then read `innerWidth` with `javascript_tool`.
If Chrome refuses a narrow window, report the width you really tested.

`resize_window` shows how the layout reflows. It does not send touch events or a phone user agent, so it can't
test content that depends on device detection. Say so in the report if the site does that.

## Common Breakpoints by Framework

| Framework | Breakpoints |
|-----------|-------------|
| Tailwind CSS | 640, 768, 1024, 1280, 1536 |
| Bootstrap | 576, 768, 992, 1200, 1400 |
| Material UI | 600, 900, 1200, 1536 |

Capture at the framework's breakpoints if the site uses a known framework.
The standard 3-viewport capture (1440, 768, 375) covers the most important transitions.
