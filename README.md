# Sparkboard

A simple, local-first visual whiteboard. Sketch ideas, organize sticky notes, connect shapes, and drop in images, PDFs, maps, and videos—all stored locally on your device with no accounts or cloud setup.

**[Download Sparkboard 1.3.1 for Mac (Apple Silicon · macOS 14+)](https://github.com/7drbw7mdgf-lgtm/sparkboard/releases/download/v1.3.1/Sparkboard-1.3.1-macOS-arm64.dmg)** · [Release notes](https://github.com/7drbw7mdgf-lgtm/sparkboard/releases/tag/v1.3.1) · [MIT License](LICENSE)

<!-- A main-branch push triggers the Fasthosts production build and live verification. -->

## Install or run

### macOS app

Download **[Sparkboard-1.3.1-macOS-arm64.dmg](https://github.com/7drbw7mdgf-lgtm/sparkboard/releases/download/v1.3.1/Sparkboard-1.3.1-macOS-arm64.dmg)**, open it, and drag **Sparkboard** to **Applications**. Everything needed to run the app is bundled inside.

### Run in your browser

Requires Node.js 24 or newer (no external API keys or frontend bundler required):

```sh
git clone https://github.com/7drbw7mdgf-lgtm/sparkboard.git
cd sparkboard
npm ci
npm run build
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

To use Benchline locally, run `npm run sai:build` to build the planner at [http://localhost:3000/sai/](http://localhost:3000/sai/).

### Use Sparkboard on a phone

The same hosted editor at [sparkboard.co.uk](https://sparkboard.co.uk/) uses a mobile layout on narrow/touch screens. Swipe sideways through the bottom tool dock, tap a tool and then the canvas to add an item, use two fingers to pinch/zoom or move around the board, twist two fingers on a shape to turn it, and use **Fit** to recenter. The board library, formatting, templates and export actions remain available from the top controls. Work is still saved locally in that browser unless optional account board sync has been configured; it does not cover Benchline tasks.

The source website is deployed from `main` when the Fasthosts GitHub Actions environment is configured. For deployment details see [DEPLOYMENT.md](DEPLOYMENT.md).

## Visual workspace modes

The workspace mode bar keeps four views on the **same board**, with the same saved objects:

- **Canvas:** Your existing freeform whiteboard and advanced shape editor, unchanged.
- **Mind map:** Add a root from the mode bar, then hover or select a topic. A **+** beside it adds a daughter topic; a **+** under it adds a sibling. Tab and Enter do the same. Branches on the left of the centre stay on the left when the map is arranged. A **−** / **+N** badge above a topic folds its branches; collapsed topics show how many topics are hidden. Topic controls also expose a **Style** master for colour, connector route, arrows, thickness and stroke pattern. New child topics inherit the nearest ancestor's master style. Double-click a topic to edit its label.
- **Flowchart:** Create colour-coded **Start**, **Process**, **Decision**, **Input/output** and **End** nodes. Hover or select a shape and drag one of its nodes onto another shape to connect them, or into empty space to drop a linked step. New links use elbow routing and directional arrows. Select a connector and double-click it (or use **Route** on mobile) for advanced controls: source/target ports, route, arrows, colour, thickness, routing mode and labels. You can add, drag and clear manual bend points; Double-click, double-tap or Alt-click a blue bend handle to remove it. Manual waypoints intentionally override automatic obstacle routing until reset.
- **Outline:** Browse and edit mind-map topic labels in a structured sidebar. Expand/fold branches or select a topic on the canvas without duplicating objects. Parent topics remain visible when a branch is folded; leaf details are concealed.

Use **Convert** in Mind map mode to turn an existing selected shape and its outgoing connections into a hierarchy. The conversion is explicit: other whiteboard artwork stays freeform, and arranging a mind map does not move unrelated objects. All modes use ordinary Sparkboard JSON/board storage and work with the existing undo/redo and backup systems. On desktop, the mode bar sits below the board tabs. On compact screens the canvas fills the entire viewport, and **Canvas / Map / Flow / Outline** sit in the bottom dock with **Add / Tools**. **One finger selects and moves objects**; use **two fingers to pan or pinch-to-zoom**, or twist them to turn the shape under your fingers. Tap a shape to reveal its connection nodes, then drag one onto another shape. Deleting a topic removes that branch and every wire attached to it. Tap **Add** to insert a flowchart or mind-map step; in **Tools**, choosing a sticky, text item or a shape creates it directly in view. When drawing or erasing, tap the floating **Done** button to return to selection. Undo, redo and fit are available under **Tools**. Formatting remains in a compact bottom sheet.

## Consistent Benchline theme and Sparkboard connector editing

Hosted Benchline uses one shared Sparkboard-aligned set of colours and visual rules across navigation, dashboards, task editors, Kanban, Gantt, Calendar, modal panels and mobile controls: **#4262ff** blue for primary actions, **#fafaf8** for the page, **#e6e6e2** for outlines, **#292c31** for text, and matching **DM Sans / Manrope** typography. The Benchline PWA manifest, browser theme and installed-app icon use this same palette. Task completion, priority, alerts and distinct external event sources retain their semantic colours.

On Sparkboard mind maps, **Add child** is offset away from the separate shape-to-shape connector port, and **Add sibling** has its own lower hit area. Elbow connectors support choosing **horizontal-first** or **vertical-first**, editing the exact **X/Y position** of a selected manual bend, step-size nudges of **1/5/10/25/50 canvas units**, removing individual bends, straightening, reversing direction, and restoring auto-routing. Precision nudge controls remain open for multiple edits, and all changes use normal board undo/redo.

## Sparkboard ↔ Benchline controls and task handoff

On the **same hosted origin and browser profile**, creating a task from Sparkboard adds a visual node to the current board and queues the task for Benchline. When Benchline saves the imported task, it writes a receipt; Sparkboard then distinguishes **queued**, **saved**, and **not sent** states without creating duplicates. A later board render or revisit retries previously unsent handoffs. Choose **Create and open in Benchline** to go straight to the new task, or click the badge on an existing task card. Saved title, notes, priority, dates and completion updates flow back to its source board; customised canvas labels and layout are preserved. **Open source board** returns to the exact board and selects the source node. Removed planner tasks are marked unavailable without deleting board nodes or recreating tasks. This integration is local to the same origin and browser profile; it does **not** add cross-device project sync or shared account storage.

Benchline adopts Sparkboard's editing conventions: blue **#4262ff** primary actions, warm neutral surfaces, **DM Sans** text and **Manrope** headings, accessible focus highlights, desktop **Undo/Redo** in the header, **New task** in the sidebar, and mobile Undo/Redo under **···**. The task list has direct **complete/reopen** and **Edit** buttons; Kanban retains drag-and-drop and move arrows and has a visible **Edit task** action. Gantt provides draggable bars and edges, precise editing, independent timescale/zoom, and keyboard date adjustment. Calendar exposes period selection, source filters and date navigation. Benchline's new shortcuts outside text inputs and dialogs are **N** (new task), **/** or **Ctrl/⌘K** (search), **1–5** (Overview, Tasks, Gantt, Calendar, Kanban), **?** (help), **Ctrl/⌘Z** (undo), and **Ctrl/⌘Shift+Z** or **Ctrl+Y** (redo). Controls are adapted to a planner; this does not add whiteboard-only drawing tools to Benchline.

## Benchline's focused hosted interface

Benchline at **/sai/** now opens to a minimal overview: outstanding tasks, deadlines, the next meeting and project dates. Desktop has four primary destinations (Overview, Tasks, Timeline and Calendar); Kanban lives under **More views**. Mobile uses the same four primary tabs and puts Kanban, settings and help under the overflow menu. Search and project tools (backup, project dates, undo/redo and sample import) remain available in the header. Full task editing and advanced Gantt functionality remain in their respective views. This is a presentation-only simplification: it does not migrate or delete saved project data. Benchline project data is still local to the browser, not part of Sparkboard account board sync.

Benchline's hosted **Calendar** now uses a single **View** dropdown for **Day, 3 days, Week, Month, Quarter, and Year**, plus **Previous/Today/Next**, an exact-date jump, and a compact **Show** menu for source visibility. Quarter and Year show clickable month grids with task and meeting markers; clicking a day opens the Day view. The seven-day view remains a complete week but can scroll horizontally on phones rather than squeezing every day into a narrow column. A single **Calendar settings** action replaces duplicate sync buttons. The theme aligns with Sparkboard: **#4262ff** blue accents, warm **#fafaf8** workspace background, consistent neutral borders, and matching dark styles. Existing task dates, meetings, calendar feeds and project data are retained; this hosted integration does not automatically update standalone Sai.

In the hosted Benchline Gantt timeline, the **Time scale** dropdown offers **Days, Weeks, Months, Quarters, and Years**, with matching two-row date headings and a remembered selection. **Zoom −/+**, **Today**, and fractional **Fit** work independently of the scale. Drag a task bar to move it or its left/right grips to resize start/end dates on mouse or touch; keyboard **←/→** moves by a day, **Shift+←/→** adjusts the end, and **Alt+←/→** adjusts the start. Tap/select a task and choose **Edit task** for precise date controls; date changes are only committed at pointer release.

Benchline's **Kanban board** now uses cleaner task cards without assignee avatars, with an expandable **Filters** menu and mobile-friendly swipeable status columns. Use the visible arrows on each card to move it between statuses when dragging is awkward on a phone. The **Gantt chart** uses a narrower task list on desktop and opens as a full-width timeline on mobile; **Show tasks / Hide tasks**, **Fit** and **Today** provide simple navigation without losing date editing or dependencies. Task creation, task details, task lists and Gantt rows no longer expose assignee selection or avatar clutter in the hosted planner. Existing assignee fields are retained in saved data for compatibility, not deleted. These hosted changes do not automatically update the standalone Sai repository.

## Task handoff to Sai / Benchline

Use **✓ Task** in the desktop board mode bar, or **Add → New task** on mobile, to create a task card on the current board (under the selected mind-map topic where applicable). Enter a title, optional due date, priority and notes. The task is saved with the board and added to Benchline at **/sai/** in this browser: it shows on the home list and in the task list, including when Benchline is already open. On a phone, Benchline keeps a labelled view bar under the title, in the manner of a calendar app, rather than a row of buttons along the bottom. Sparkboard in the Benchline header returns to the board that opened the planner and selects the linked card when you opened Benchline from a task. Benchline can also be added to the home screen from that address. Stable task IDs prevent duplicate imports. Benchline edits linked task fields and publishes saved updates back to the board, including when the board is open in another tab. Click a task badge to edit it in Benchline and use **Open source board** to return. Benchline project data and Sparkboard boards are saved separately; Sparkboard account board sync **does not** sync Benchline projects or the handoff queue across devices.

## Features

- **Notes, 18 shapes & vector reshaping:** Sticky notes, editable text, and a searchable 18-shape library. Press `A` or click **Reshape points** (`◇`) to drag, add, or remove vector anchor points on any shape or stroke just like Illustrator.
- **Line tool & smart connectors:** Draw standalone lines (`L`). Hover or select a shape and drag a port node to another shape. Routes can be **Straight**, **Curved**, or **Elbow**, with **Solid / Dashed / Dotted** strokes, custom start/end arrowheads (`None`, `Open`, `Filled`, `Circle`, `Diamond`), and inline labels.
- **Unified Format panel & built-in updates:** Customize appearance, line styles, shape types, and alignment in the **Format** panel, with automatic background update checks and verified one-click updates from GitHub releases.
- **Smooth drawing & eraser:** Freehand strokes use quadratic Bezier smoothing, with a dedicated **Stroke Eraser (`E`)** tool.
- **PDFs, videos & maps:** Drop in images and local PDFs (rendered right on the board with page navigation), or use the **Embed** menu to add YouTube/Vimeo videos, Google Maps, and PDF links.
- **Floating workspace & smart frames:** Switch between open boards in the top tab bar, close tabs without deleting boards, and drag **Frames** to automatically move items inside them.
- **4-corner resize, rotation & smart guides:** Resize from any corner (`Shift` to lock aspect ratio), rotate directly on the canvas (`Shift` to snap 15°), and snap to orange smart-alignment guides.
- **Local storage & backups:** Boards autosave locally on your device. Export or import full editable JSON backups (including attachments), or export to PNG, SVG, and PDF.

## Shortcuts

| Action                     | Shortcut                        |
| -------------------------- | ------------------------------- |
| Select / Pan               | V / H                           |
| Pan temporarily            | Space + drag                    |
| Sticky / Text / Link       | N / T / K                       |
| Rectangle / Circle / Frame | R / O / F                       |
| Line / Draw                | L / P                           |
| Stroke eraser              | E                               |
| Reshape anchor points      | A                               |
| Multi-select               | Shift-click / drag empty canvas |
| Select all                 | Cmd/Ctrl + A                    |
| Edit                       | Enter or double-click           |
| Rename board tab           | Double-click tab or F2          |
| Copy / Paste               | Cmd/Ctrl + C / V                |
| Duplicate                  | Cmd/Ctrl + D                    |
| Group / Ungroup            | Cmd/Ctrl + G / Shift + G        |
| Undo / Redo                | Cmd/Ctrl + Z / Shift + Z        |
| Find                       | Cmd/Ctrl + F                    |
| Nudge                      | Arrow keys; Shift for 10 px     |
| Delete                     | Backspace / Delete              |
| Zoom                       | Pinch or Ctrl + scroll          |

## Development & packaging

```sh
npm run check         # Syntax-check all JavaScript modules
npm test              # Run automated tests
npm run format        # Format JavaScript, CSS, HTML and Markdown
npm run build:mac     # Build build/macos/Sparkboard.app (Apple Silicon, macOS 14+)
```

## License

Website publishing: [DEPLOYMENT.md](DEPLOYMENT.md). Pushes to `main` can deploy automatically to Fasthosts once its GitHub Actions environment secret is configured.

Optional Google, Facebook, Apple and Microsoft account setup: [AUTH-SETUP.md](AUTH-SETUP.md). Accounts identify users; boards remain stored on this browser until cloud sync is implemented.

[MIT](LICENSE), copyright 2026 Sparkboard contributors. The macOS bundle includes the Node.js runtime license, and the local PDF viewer uses bundled Mozilla PDF.js (Apache-2.0) in `assets/pdfjs/`.

## Editing and recovery

Each open board keeps its own Undo/Redo history and zoom/pan view for the current session. Closing a tab releases its session history. Copying a frame includes its nested contents and internal connectors; exports preserve the canvas’s stacking order.

New lines show two curve handles automatically when selected. Drag either handle to bend the line; endpoint handles move the ends. Curves are preserved in backups, copied lines, Undo/Redo, and exports.

Connectors snap to shape edges as well as the four port nodes that appear when you hover or select a shape. Drag a port to another shape; the highlighted target and magnetic marker show the binding. Edge anchors follow notes through movement, resizing and rotation. Select a connector and drag either blue endpoint to reattach it to a different shape. Undo/Redo and editable backups preserve these bindings.

Connectors avoid intervening objects by default. Straight and elbow routes use clear segments; curved routes round their detours. **Format → Smart routing → Direct route** turns avoidance off for a selected connector. Routing uses shape outlines for attachment and padded rotated bounds for clearance, with a bounded search on dense boards. Overlapping or completely blocked anchors may need the shapes moved apart. Exports and Fit include the routed path and its label.

Concurrent windows use revision-protected saves. If a board has changed elsewhere, Sparkboard keeps the local edits and offers to save a separate board or download an editable backup. Conflicting recovery drafts become separate boards. Storage version 3 closes older editor connections before enabling this protection; refresh any older open Sparkboard windows. Older releases cannot open an upgraded workspace until updated.

## Orthogonal Gantt dependencies and browser checks

Hosted Benchline renders finish-to-start dependencies as elbow connectors in the same content coordinate system as the task bars. Arrow tips meet the start edge; return lanes handle overlapping and backwards dates. The shared geometry includes the six-pixel minimum bar width at fractional zoom. Small side gutters keep first-day arrowheads and final-day elbows visible. Drag previews account for horizontal scroll and cancel without saving on interrupted touch gestures. Links can be selected by touch; the removal control also supports keyboard activation.

Run `npm run sai:build`, `npx playwright install chromium`, then `npm run test:browser` for real hosted-app browser regressions. CI and the production deployment workflow run these checks before upload. The homepage miniature has no task dependency links and is unchanged.

The task bridge uses Benchline as the editor for linked task fields. Canvas text customised independently remains a canvas label. Planner task deletion does not delete the source node. Missing source boards and nodes fall back to the available workspace. Existing saved projects and receipt/queue keys remain compatible. These changes apply to the hosted Benchline build, not standalone Sai.
