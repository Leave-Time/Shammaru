# Shammaru UI redesign proposal

Status: review only. No production UI changes are included in this proposal.

## Direction

**Working title: Focused Workbench**

Shammaru should feel like a serious local IDE for problem authors: quiet chrome, strong editor focus, visible task state, and motion that explains transitions. The design keeps the current product model and pages, but changes the visual grammar from “stacked cards” to “editor surfaces + rails + status bars”.

The visual language is inspired by modern IDEs such as VS Code, Zed, and JetBrains Fleet:

- dark-first, with a deliberate light theme rather than an inverted palette;
- one accent color for focus and progress, semantic colors only for results;
- borders and background changes define regions; cards are reserved for transient or high-value content;
- dense controls in chrome, generous line-height in authored content;
- keyboard-first affordances and predictable panel resizing.

## Desktop shell

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│  shammaru   [workspace / autumn-2026 / 星轨之间]                 ● saved   main  ⌘K  [agent] │
├──────┬─────────────────────┬───────────────────────────────────────────────┬─────────────────┤
│ rail │ project navigator   │ editor/workbench                               │ context panel   │
│ 48px │ 248px               │ tabs + toolbar + active surface                │ 320px           │
│      │                     │                                               │                 │
│  ⌂   │ WORKSPACE           │ 星轨之间                         [statement]  │ AGENT           │
│  ◫   │ 秋季训练赛 2026     │ ───────────────────────────────────────────── │ task state      │
│  ◌   │  A  星轨之间        │  markdown source         │   live preview    │ context         │
│  ◒   │  B  无声的信号      │  Monaco                 │   authored doc    │ diff / actions   │
│      │  + 新建题目         │                                               │                 │
│      │                     │                                               │                 │
├──────┴─────────────────────┴───────────────────────────────────────────────┴─────────────────┤
│  Problems 3   Tests 36   Last run 2m ago   0 errors                         UTF-8  LF  C++  │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Shell rules

- A 48px icon rail owns global navigation. Labels appear on hover or when the rail is expanded.
- The project navigator is a tree, not a collection of project cards. It shows the active branch, dirty state, problem list, and a single clear create action.
- The center workbench is always the strongest region. The active tab gets an accent underline and a subtle top glow; inactive tabs stay quiet.
- The Agent panel is a context inspector. It does not compete with the editor: compact task header, chronological messages, diff preview, and one composer at the bottom.
- The bottom status bar is a single continuous strip. It reports save, branch, test count, language, and encoding without extra containers.
- All resizable boundaries use a 1px divider with a 4px hit area and a 120ms highlight on hover.

## Core views

### 1. Project overview

Use an open layout with one “continue work” row and a compact project table. The first viewport should answer: which project is open, what changed, and what needs attention.

- Header: project name, branch, save state, primary action `新建题目`.
- Main: recent problems as rows with title, kind, tags, test count, and validation state.
- Secondary: recent activity and exports as a timeline, not separate metric cards.
- Empty state: one sentence, one primary action, no decorative illustration.

### 2. Problem workspace

The problem view has four stable tabs: `题面`, `解法`, `测试`, `配置`. The heading stays pinned while the content scrolls.

- Heading row: title, problem kind, dirty/save state, run action.
- Editor toolbar: source/preview/split segmented control, language selector, format indicator.
- Body: source editor and preview are two true panes separated by a draggable divider.
- Preview is a document surface with readable 68ch measure, not a card inside the editor.
- The right Agent panel switches context based on the active tab and can be collapsed to 0px.

### 3. Test workspace

Tests should read like an execution console:

- Top strip: run reference solution, generate data, filter by group/status.
- Main list: virtualized rows with index, group, source, verdict, time, and expandable diagnostics.
- Result colors are semantic and restrained: green for pass, amber for pending, red for failure.
- The selected test opens a detail drawer from the right edge, keeping the list position stable.
- The run button becomes a progress control with elapsed time and cancel action.

### 4. Agent context panel

The Agent panel uses a narrow hierarchy:

1. task header: role, model, permission state;
2. current task row: running / waiting / needs review;
3. message stream with compact timestamps;
4. diff review block with accept/reject controls;
5. composer with command confirmation state.

Do not show marketing copy, large avatars, or decorative suggestion cards. Suggestions can appear as one-line command prompts when the conversation is empty.

## Visual tokens

### Dark theme

```text
canvas       #111316   app background
surface      #171a1f   navigator and panels
surface-2    #1d2229   hover and selected rows
editor       #0f1114   Monaco/document canvas
border       #2a3038   region boundaries
text         #e7eaf0   primary text
muted        #8b93a1   secondary text
accent       #8ab4ff   focus, active tab, links
success      #5bd6a2   passed / saved
warning      #e7b86b   pending / review
danger       #f07f84   failed / destructive
```

### Light theme

```text
canvas       #f4f6f8
surface      #ffffff
surface-2    #edf1f5
editor       #fbfcfd
border       #d9dee6
text         #1b2028
muted        #687282
accent       #3867d6
success      #1c9b68
warning      #a66c00
danger       #c13d48
```

### Type and geometry

- UI font: Geist Variable; authored documents keep the existing readable sans stack.
- Code font: JetBrains Mono, 13px / 1.65.
- Chrome labels: 11px / 1.3, medium weight, no all-caps except tiny section markers.
- Page title: 20px / 1.25, 640 weight. Section title: 13px / 1.35, 600 weight.
- Spacing scale: 4, 8, 12, 16, 24, 32.
- Radius: 4px for controls, 6px for transient surfaces, 0px for editor regions.
- Shadows: none for fixed regions; one soft shadow only for popovers and drawers.

## Motion

Motion should indicate where attention moved:

- panel open/close: 180ms cubic-bezier(0.22, 1, 0.36, 1), width and opacity together;
- tab switch: 140ms underline slide, content crossfade 100ms;
- row hover/selection: 100ms background and border color;
- task progress: indeterminate 1.4s linear bar, no pulsing cards;
- diff accept/reject: 180ms height collapse with a brief accent flash;
- toast/status: enter from bottom 180ms, leave 120ms;
- respect `prefers-reduced-motion` by removing transforms and keeping opacity-only transitions.

## Responsive behavior

- 1280px+: rail + navigator + editor + Agent panel.
- 960–1279px: navigator remains, Agent panel becomes an overlay drawer; editor stays full height.
- 700–959px: rail collapses, navigator becomes a slide-over; tabs remain horizontal and scrollable.
- <700px: one active surface at a time; editor/preview/test detail use full-screen sheets; bottom status keeps only save and run state.

## Interaction details to preserve

- `⌘K` / `Ctrl+K` opens the command/search palette.
- Every long-running operation exposes progress, cancel, and a durable result in history.
- Destructive or local command execution remains explicitly confirmed.
- Unsaved, saved, and validation states are always visible in the title row or status bar.
- Existing project, problem, test, Git, export, guide, and Agent workflows remain intact.

## Review checklist

Please review these decisions before implementation:

1. dark-first IDE shell with a blue focus accent;
2. 48px global rail plus 248px project navigator;
3. editor-first center with collapsible 320px Agent context panel;
4. open region layout instead of nested cards;
5. compact motion timings and reduced-motion support;
6. test results presented as an execution console with a detail drawer.

After approval, implementation should start with the shell/tokens, then the problem workspace, then Agent and test states, followed by browser-based visual QA at desktop and mobile widths.
