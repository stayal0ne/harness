# UI/UX research for the operator console

Looked up 2026-11-28. Every rule below was read from the page named beside it. Where a page could not be read, that is stated, and nothing was filled in from memory.

## Rules found, by source

### Nielsen Norman Group, 10 usability heuristics
https://www.nngroup.com/articles/ten-usability-heuristics/ (last reviewed 2024-01-30)

1. Visibility of system status: always say what is happening, quickly.
2. Match the real world: use the user's words, in a natural order.
3. User control and freedom: a clearly marked way out (Cancel, Undo).
4. Consistency and standards: the same word, look and action must mean the same thing everywhere in the product, and follow common conventions.
5. Error prevention: constraints and good defaults before error messages.
6. Recognition rather than recall: show the options, do not make people remember.
7. Flexibility and efficiency: shortcuts for experts.
8. Aesthetic and minimalist design: every extra element competes with the ones that matter.
9. Error messages in plain words with a fix.
10. Help in context, at the moment it is needed.

### Nielsen Norman Group, grouping form elements with white space
https://www.nngroup.com/articles/form-design-white-space/

- A label sits closer to its own field than to any other field (law of proximity).
- Labels go above their fields. This is the easiest to scan.
- Never use placeholder text as the label.
- Group related fields and separate groups with more white space. A 15-field form became three groups of 4 to 6 fields.

### web.dev, form design basics
https://web.dev/learn/forms/design-basics

- Every control has a visible label, placed above it. Short wording.
- Help text is attached to its field. Errors appear next to their control.
- One column, so reading order and tab order match.
- Controls at least 48px tall with space between them. Text at least 16px in inputs.
- A button looks like a button and a link like a link.

### IBM Carbon, spacing
https://carbondesignsystem.com/elements/spacing/overview/

- One spacing scale: 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160 px. Values off the scale "should be avoided whenever possible".
- Small steps inside a component, large steps between sections.
- Things that are close read as related, and the relation weakens as space grows. Space can group content without divider lines.
- More space around a thing signals that it matters. A section can be dense, but the page as a whole must not feel crowded.

### Figma design systems, space, grids and layouts
https://www.designsystems.com/space-grids-and-layouts/

- An 8pt scale for elements with a 4pt half step for small text and icons.
- Line heights divisible by 4, so text sits on a 4pt grid.
- Example: 20px line height plus 8px padding top and bottom makes a 36px button.

### Figma design systems, typography
https://designsystems.com/typography-guides

- Keep the list of weights short. Use size before adding another weight.
- Start from one base size for body text. Line height about 1.5 times the font size as a starting point.

### Refactoring UI, labels are a last resort
https://www.refactoringui.com/previews/labels-are-a-last-resort

- Do not default to "label: value" rows. Everything gets equal emphasis and the layout has no hierarchy.
- Drop the label when the value explains itself. Merge label into value ("3 steps", not "Steps: 3").
- Where a label is needed, make it secondary: smaller, lower contrast, lighter.

### Google, design a dark theme with Material
https://codelabs.developers.google.com/codelabs/design-material-darktheme/

- Base surface is a dark grey (#121212), not black.
- Raised surfaces get lighter, not shadowed. The higher the surface, the lighter it is.
- Text on dark: 87% white for main text, 60% for secondary, 38% for disabled. Never pure white.
- Saturated colours "vibrate" on dark backgrounds. Use lighter, less saturated tints, and keep full saturation for small, high-impact parts.
- The accent colour is used rarely, so it carries weight where it appears.

### Google Design, Material dark theme case study
https://design.google/library/material-design-dark-theme

- Fewer raised layers keeps a screen glanceable.

### W3C, WCAG contrast
https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum

- Normal text needs a contrast ratio of at least 4.5:1. Large text (about 24px, or 18.5px bold) needs 3:1.
- Disabled controls and pure decoration are exempt.
- Borders of inputs, focus rings and selection marks also need enough contrast (the draft page for 1.4.11 that was readable gives 3:1 for thick marks).

### Smashing Magazine, UX strategies for real-time dashboards
https://smashingmagazine.com/2025/09/ux-strategies-real-time-dashboards/

- Most critical items top-left. About five visible elements per view.
- Red and orange only for alerts, green and blue for healthy, grey for neutral or past.
- Never colour alone: pair it with an icon, a shape or a word.
- Motion: 200 to 400 ms for value changes, 100 to 150 ms for control feedback, under 300 ms for list reordering. A subtle pulse, not constant motion. Respect reduced-motion settings.
- Show freshness: "Live", "Paused", last updated.
- Skeletons, not spinners.

### UXPin, dashboard design principles
https://www.uxpin.com/studio/blog/dashboard-design-principles/

- Size and weight make the hierarchy: large bold numbers, small labels, consistent styles.
- Start with a few core numbers and reveal the rest on demand.
- Bright colours only for anomalies. One colour never means both good and bad.

### Graph editors
- Adobe Substance Designer, graph creation etiquette (https://experienceleague.adobe.com/en/docs/substance-3d-designer/using/best-practices/graph-creation-etiquette): inputs on the left, outputs on the right, aligned. Short, clear names.
- BestHub, designing complex graph editors (https://www.besthub.dev/articles/designing-complex-graph-editors-balancing-control-flexibility-and-immersion-09aed894c6fb): card-like nodes, settings panel on the right, highlight a newly added node so it can be set up right away, few modal pop-ups, low visual noise.
- Blender developer forum thread on node graph orientation (opinions, not official guidance; https://devtalk.blender.org/t/the-tyranny-of-node-graph-orientation/12023/18): keep nodes small, edit properties in a docked side panel, not on the node.
- dev.to, what makes a flow builder maintainable (opinion; https://dev.to/siddharthaghosh/the-evolution-of-no-code-ux-what-makes-a-flow-builder-maintainable-21eh): one job per node, show branches and conditions visibly.

## Pages that could not be read
- Material Design dark theme spec (m2.material.io and m3.material.io need JavaScript). The Google codelab above was used instead.
- Refactoring UI "7 practical tips for cheating at design" on Medium (site refused the fetch).
