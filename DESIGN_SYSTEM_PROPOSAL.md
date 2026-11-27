# Shammaru shadcn/UI Redesign - Design System Proposal

## Project Overview

**Shammaru** is an Electron-based problem authoring IDE. The current design uses a custom sidebar + editor layout with a 236px navigator sidebar and embedded agent panel. The redesign will implement a modern, cohesive desktop application experience using shadcn/ui components.

---

## Design Direction

### Brand & Purpose
Shammaru is a **serious, professional problem authoring workbench** for competitive programming problem setters. The UI should feel:
- **Focused**: Quiet chrome that emphasizes content and editor
- **Intentional**: Every UI element serves a purpose; no marketing or decorative elements
- **Responsive**: Adapts gracefully from 1280px+ desktop to 700px+ tablets
- **Accessible**: Keyboard-first workflows, clear state indicators, semantic colors

### Guiding Principles
1. **Dark-first, intention-driven light mode**: Dark theme emphasizes editor focus; light theme is a deliberate inversion, not auto-generated
2. **One accent color for focus**: Blue (#8ab4ff dark / #3867d6 light) indicates interactivity, focus, and progress
3. **Semantic colors only for results**: Green (success), Amber (pending), Red (failure) appear only in test results and validation states
4. **IDE-inspired chrome**: Inspired by VS Code, Zed, and JetBrains Fleet—dense controls in navigation, generous line-height in content
5. **Desktop-first layout**: 48px global rail + collapsible 280px navigator + full-width editor + optional 320px agent panel

---

## Core Layout System

### Desktop Shell (1280px+)

```
┌───────────────────────────────────────────────────────────────────────────────────────────────────┐
│ shammaru  [workspace / autumn-2026 / 星轨之间]          ● saved   main  ⌘K  [agent]  [settings] │
├──────┬──────────────────────┬────────────────────────────────────────────────┬──────────────────┤
│ rail │ navigator            │ editor/workbench                               │ agent panel      │
│ 48px │ 280px                │ tabs + toolbar + surfaces                      │ 320px            │
│ ●    │ WORKSPACE            │ 星轨之间                              [▶ save] │ AGENT            │
│ ◫    │ autumn-2026 ◀        │ ─────────────────────────────────────────────  │ task state       │
│ ●    │  A  星轨之间         │  view: source │ preview                       │ context / diff   │
│ ◒    │  B  无声的信号       │  [statement content or code editor]            │ actions          │
│      │  + create            │                                                │                  │
├──────┴──────────────────────┴────────────────────────────────────────────────┴──────────────────┤
│ Problems 3   Tests 36   Last run 2m ago   0 errors                           UTF-8  LF  C++  │
└───────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Responsive Breakpoints

| Breakpoint | Layout | Behavior |
|---|---|---|
| **1280px+** | 4-column | Rail + Navigator + Editor + Agent (all visible) |
| **960–1279px** | 3-column | Rail + Navigator + Editor; Agent becomes overlay drawer |
| **700–959px** | 2-column | Rail + Editor (full height); Navigator becomes slide-over drawer |
| **< 700px** | 1-column | Full-screen sheets; Status bar simplified |

---

## Component Architecture

### 1. Global Navigation Rail (48px)

The rail is the primary navigation hub. Icons are semantic and memorable:
- **Home** (house): Workspace overview
- **Book** (library): Problem library and search
- **Beaker** (flask): Test runner and results
- **History** (git-branch): Version control and history
- **⚙** (settings): Workspace settings
- **L** (avatar): User profile / logout

**Interaction:**
- Single click: Navigate to page
- Hover: Tooltip appears with label
- Long hover: Shows expanded state (optional, for desktop only)
- Keyboard: `1–5` quick-nav shortcuts

---

### 2. Project Navigator (280px, collapsible)

A tree-based navigator showing:
- **Header**: Workspace name, quick-access buttons
- **Project list**: Collapsible projects with dirty state indicator (dot)
- **Problem tree**: Nested list of problems in active project (letters A–N)
- **Add problem**: "+新建题目" button at bottom
- **Project state**: Git branch, unsaved count, file stats

**Components Used:**
- `Button` (for all interactions)
- `Badge` (for counters and status)
- `Tooltip` (for hover text)
- Icons (lucide-react)

---

### 3. Main Editor Workbench

The editor region is split into tabbed workspaces (problem / test config / exports):

#### Problem Workspace Tabs: `题面 | 解法 | 测试 | 配置`

**Header (sticky):**
- Problem title, kind badge, dirty/save state indicator
- Primary action: Run / Generate tests

**Editor Toolbar:**
- Segmented control: `Source | Preview | Split`
- Language selector dropdown
- Format indicator (UTF-8, LF, C++)

**Content Panes:**
- **Source pane**: Monaco editor or markdown input
- **Preview pane**: Live markdown / problem statement preview
- **Divider**: Draggable 1px border with 4px hit area

**Components Used:**
- `Tabs` (tab navigation)
- `Badge` (state indicators)
- `Button` (toolbar actions)
- `SegmentedControl` or custom toggle (view mode)
- `Select` (language picker)
- Monaco Editor (integrated)

---

### 4. Agent Context Panel (320px, collapsible)

A narrow, focused panel showing AI assistant context:

**1. Task Header:**
- Role: "Agent" with Sparkles icon
- Status badge: "Connected" / "Idle" / "Running"
- Close button (X)

**2. Context Indicator:**
- Problem title and current section
- Quick state: "Ready to review"

**3. Message Stream:**
- Chronological messages from agent
- Compact avatar (Sparkles icon)
- Timestamps (relative: "2m ago")
- Message text with syntax highlighting for diffs

**4. Diff Review Block (if proposal pending):**
- "题面修改建议" title
- Editable textarea with change preview
- Accept/Reject buttons

**5. Composer:**
- Textarea for task input
- Model picker (inline)
- Send button
- Status text: "处理中..." or "Ready"

**6. Footer:**
- Policy note: "Agent 不会静默修改文件"

**Components Used:**
- `Card` (panel container)
- `Badge` (status)
- `Button` (actions)
- `Textarea` (input)
- `Select` (model picker)
- `ScrollArea` (for message stream)

---

### 5. Status Bar (full-width, sticky bottom)

A continuous 32px strip showing:
- Save indicator (● or ○)
- Git branch name
- Problem / Test count
- Validation state ("0 errors")
- Encoding and line ending format (UTF-8, LF)
- Programming language (C++, Python, Java)

**Interaction:**
- Click save indicator: Save file
- Click branch: Open git menu
- Click language: Change language

---

## Color System

### Dark Theme (Default)

| Token | Value | Purpose |
|---|---|---|
| **Canvas** | #111316 | App background |
| **Surface** | #171a1f | Navigator and panels |
| **Surface-2** | #1d2229 | Hover and selected rows |
| **Editor** | #0f1114 | Monaco/document canvas |
| **Border** | #2a3038 | Region boundaries |
| **Text** | #e7eaf0 | Primary text |
| **Muted** | #8b93a1 | Secondary text |
| **Accent** | #8ab4ff | Focus, active tab, links |
| **Success** | #5bd6a2 | Passed / saved |
| **Warning** | #e7b86b | Pending / review |
| **Danger** | #f07f84 | Failed / destructive |

### Light Theme

| Token | Value | Purpose |
|---|---|---|
| **Canvas** | #f4f6f8 | App background |
| **Surface** | #ffffff | Navigator and panels |
| **Surface-2** | #edf1f5 | Hover and selected rows |
| **Editor** | #fbfcfd | Monaco/document canvas |
| **Border** | #d9dee6 | Region boundaries |
| **Text** | #1b2028 | Primary text |
| **Muted** | #687282 | Secondary text |
| **Accent** | #3867d6 | Focus, active tab, links |
| **Success** | #1c9b68 | Passed / saved |
| **Warning** | #a66c00 | Pending / review |
| **Danger** | #c13d48 | Failed / destructive |

---

## Typography & Spacing

### Font Stack
- **UI**: Geist Variable (system font fallback if unavailable)
- **Code**: JetBrains Mono (Monaco in editor)
- **Authored content**: Current readable sans stack (maintained)

### Scales

**Type:**
- Page title: 20px / 1.25 line-height, 640 weight
- Section title: 13px / 1.35 line-height, 600 weight
- Body text: 13px / 1.5 line-height, 400 weight
- Chrome label: 11px / 1.3 line-height, 500 weight
- Code: 13px / 1.65 line-height, 400 weight

**Spacing Scale:** 4px, 8px, 12px, 16px, 24px, 32px

**Radius:**
- Controls: 4px
- Transient surfaces (popovers, drawers): 6px
- Editor regions: 0px (sharp)

**Shadows:**
- Fixed regions: none (flat design)
- Popovers and drawers: one soft shadow (0 4px 12px rgba(0, 0, 0, 0.15))

---

## Motion & Animation

All animations respect `prefers-reduced-motion`.

| Interaction | Duration | Easing | Behavior |
|---|---|---|---|
| Panel open/close | 180ms | cubic-bezier(0.22, 1, 0.36, 1) | Width + opacity together |
| Tab switch | 140ms | ease-out | Underline slide + content crossfade (100ms) |
| Row hover/selection | 100ms | ease-out | Background and border color |
| Task progress | 1.4s | linear | Indeterminate bar loop, no pulsing |
| Diff accept/reject | 180ms | ease-in-out | Height collapse + accent flash |
| Toast/status notification | 180ms enter / 120ms exit | ease-out | Slide up from bottom |

---

## Desktop App Considerations

### Window & Title Bar
- Draggable title bar (48px height, includes document tabs)
- Window controls (minimize, maximize, close) in top-right corner
- Frame integrated with UI (no separate chrome)

### Keyboard Shortcuts
- `⌘K` / `Ctrl+K`: Open command palette / search
- `1–5`: Quick navigation (rail items)
- `Ctrl+S` / `⌘S`: Save current document
- `Cmd+Shift+P`: Preferences / settings
- `Tab`: Switch between editor and preview panes
- Arrow keys: Navigate tree items (navigator)

### State Persistence
- Last open project and problem remembered
- Panel widths (navigator, agent) saved to localStorage
- Theme preference (dark/light) saved
- Editor scroll position per document

---

## Implementation Phases

### Phase 1: Design System Foundation
1. Create Tailwind config with color tokens (light + dark themes)
2. Build custom shadcn theme integration
3. Create global CSS variables for colors, spacing, typography
4. Document component patterns and usage examples

### Phase 2: Layout Shell
1. Implement 48px global rail with navigation icons
2. Build responsive 280px navigator sidebar
3. Create 4-column grid layout shell
4. Implement collapsible agent panel
5. Build status bar with all indicators

### Phase 3: Problem Workspace
1. Create tabbed workspace (题面 | 解法 | 测试 | 配置)
2. Build editor toolbar with view mode selector
3. Implement split-pane editor/preview
4. Integrate Monaco editor
5. Create live preview rendering

### Phase 4: Agent & Test UIs
1. Build agent context panel with message stream
2. Implement diff review workflow
3. Create test result display with detail drawer
4. Add progress indicators and cancel buttons

### Phase 5: Polish & Responsive
1. Implement responsive breakpoints (960px, 700px)
2. Add smooth transitions and animations
3. Test keyboard navigation and shortcuts
4. Audit dark/light theme consistency
5. Browser testing at various window sizes

---

## Example Page Preview

See **DesignPreviewExample.tsx** (included) for a working example of the shell layout using the new design system.

---

## Questions for Review

1. ✅ Is the 48px rail + 280px navigator width appropriate, or should it be adjusted?
2. ✅ Should the agent panel be collapsible to 0px, or always take 48px minimum?
3. ✅ Are the color token values (especially accent #8ab4ff) correct for your brand?
4. ✅ Should keyboard shortcuts be visible in the UI, or kept minimal?
5. ✅ Is the motion timing (180ms, 140ms, 100ms) appropriate for a desktop app?

