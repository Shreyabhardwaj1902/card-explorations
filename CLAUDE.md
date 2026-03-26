# Tables Staging

## Workflow Orchestration

### 1. Plan Mode Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately — don't keep pushing
- Use plan mode for verification steps, not just building
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy
- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One task per subagent for focused execution

### 3. Self-Improvement Loop
- After ANY correction from the user: update `tasks/lessons.md` with the pattern
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until mistake rate drops
- Review lessons at session start for relevant project

### 4. Verification Before Done
- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run tests, check logs, demonstrate correctness

### 5. Demand Elegance (Balanced)
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes — don't over-engineer
- Challenge your own work before presenting it

### 6. Autonomous Bug Fixing
- When given a bug report: just fix it. Don't ask for hand-holding
- Point at logs, errors, failing tests — then resolve them
- Zero context switching required from the user
- Go fix failing CI tests without being told how

## Task Management

1. **Plan First**: Write plan to `tasks/todo.md` with checkable items
2. **Verify Plan**: Check in before starting implementation
3. **Track Progress**: Mark items complete as you go
4. **Explain Changes**: High-level summary at each step
5. **Document Results**: Add review section to `tasks/todo.md`
6. **Capture Lessons**: Update `tasks/lessons.md` after corrections

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Impact minimal code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
- **Minimal Impact**: Changes should only touch what's necessary. Avoid introducing bugs.

## Design System

This project uses a specific AI design system. All UI must use these tokens — no freelancing with colors.

### Background Tokens
- `background-neutrals` → `#FFFFFF` — panels, cards, menus
- `background-ai-subtle` → `#F0EEF6` — subtle UI elements, surfaces
- `background-ai-accent-strong-default` → `#7B3FE4` — strong accent (FAB)
- `background-ai-accent-strong-hover` → `#6232B8` — hover state
- `background-ai-accent-strong-pressed` → `#4E2894` — pressed state
- `background-disabled` → `#E8E8E8` — disabled states

### Text Tokens
- `text-ai-default` → `#1A1A2E` — body text and headings
- `text-ai-on-accent-strong` → `#FFFFFF` — text on purple backgrounds
- `text-ai-brand` → `#7B3FE4` — brand moments and CTAs
- `text-ai-thinking` → `#A78BDB` — text being generated
- `text-ai-animated` → `#8B5CF6` — animated processing text

### Icon Tokens
- `icon-ai-brand` → `#7B3FE4` — brand icons
- `icon-ai-on-accent-strong` → `#FFFFFF` — icons on accent backgrounds

### Border Tokens
- `border-ai-accent-strong` → `#7B3FE4` — strong accent borders
- `border-ai-subtle` → `#D4CBE5` — subtle card/divider borders
- `border-ai-animated` → purple gradient (animated) — AI-active states

### Typography Scale
- `ai-heading-1` — primary headings in chat panels
- `ai-heading-2` — section headings in chat panels
- `ai-heading-3` — content headings in chat panels
- `text-ai-response-default` — AI responses, content, placeholders
- `text-ai-thinking-default` — thinking/generating/processing text

### Icons
- AI: `icon-sparks-filled`
- AI alt: `icon-single-sparks-filled`
- Sidekick: `icon-ai-cursor`
- Send prompt: `icon-arrow-up`
- Stop working: `icon-stop-circle`
- Flows: `icon-arrow-curves-sparks`

### Components
- `mds-ai-stage` — white card, rounded corners, animated gradient border (purple → pink → blue glow), used for AI processing states

### accent-strong Usage Rule
Use only once per screen for the single most important AI action:
1. Primary AI entry points (FAB)
2. AI in-progress states (animated border)
3. Brand expression moments
4. Single standout action per view

## Tech Stack
- Bun (not npm)
- React + Vite
- Stitches for styled components
- ReactFlow for canvas
- Radix UI primitives
- Tailwind CSS for layout/utility styling
