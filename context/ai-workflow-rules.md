# AI Workflow Rules

## Approach

Satu spesifikasi dibina pada satu masa. Fail `context/` ialah rujukan untuk fungsi, susunan kod dan status kerja. Perkara yang belum diputuskan ditanya atau dicatat, bukan diteka.

## Scoping Rules

- One feature at a time: the one at the top of Next Up
- Small steps that can each be checked, rather than one
  big change that can only be checked at the end
- Each step stays inside one system boundary
  (`architecture.md`); work that crosses two is two
  steps

## When to Split Work

Make it two steps when one would mix:

- Perubahan paparan dan perubahan pelayan yang tidak berkaitan
- Perubahan struktur Sheet dan ciri baharu

Rule of thumb: a step you cannot check from start to
finish in a few minutes is too big.

## Feature Specs

Every feature gets a spec in `feature-specs/`, copied
from `feature-specs/_template.md`. Its acceptance
criteria (AC-1, AC-2…) are the contract: every build
task serves an AC, and every check points back to one.

In Figma-first projects (`design.md` → Design Source),
a feature's code waits until its frames are approved
as well as its spec, and the build matches those frames.

## Before Building: Input Coverage Check

List every value the feature shows, computes, or
stores, and name its source in the spec's "Where Each
Value Comes From" table. Any value without a named
source is an owed decision — not "just wiring".

## Handling Missing Requirements

- Product behaviour comes from the context files and
  specs. Behaviour they don't describe is a question,
  not a guess
- A requirement that can be read two ways is settled in
  the context file it belongs to, then built
- If a decision is owed, either ask first, or build on
  an explicit assumption: log it in the spec as
  **D-n ⚠️ Assumed** (date, the assumption) and list it
  under Open Assumptions in `progress-tracker.md`.
  Never fill the gap silently — the assumption must
  live in the repo, not in chat
- A requirement that is missing entirely goes under Open
  Questions in `progress-tracker.md` first, so it is not
  lost in chat

## Protected Files

Leave these alone unless the user asks for a change in
them:

- Data sebenar dalam Google Sheet dan Drive admin

## Keeping Docs in Sync

When the build changes one of these, the matching
context file changes in the same step:

- The architecture or a system boundary
  (`architecture.md`)
- Where data is stored (`architecture.md` → Storage
  Model)
- A coding convention (`code-standards.md`)
- What a feature does or leaves out (its spec, and
  `project-overview.md` → Scope)

## Before the Next Feature

1. The feature works from start to finish, within the
   scope its spec gives it
2. Every AC in its spec is checked the way the project's
   Workflow Depth requires (`project-overview.md`), with
   a dated line in the spec's Verification section
3. Every invariant in `architecture.md` still holds
4. `progress-tracker.md` shows the finished work and
   any new Open Assumptions
5. `npm test` passes

## Skill Check

Runs when the stack is decided, and again whenever a
new tool joins the project (e.g. a payment provider).

1. List the stack's tools from `architecture.md`
2. Look for the vendor's official skill first; community
   skills only when there is no official one
3. Read each before proposing it: what it instructs,
   any scripts and whether they touch the network,
   size, last update
4. Present a table (skill · vendor · runs code? · size ·
   recommendation) — nothing installs without approval
5. Install = copy the reviewed files into the project's
   skills folder (`.claude/skills/`, or `.agents/skills/`
   for Codex and Gemini CLI); record source + commit SHA in
   `architecture.md` → Skills. No installer CLIs, no `-y`
6. On a new project phase: diff upstream against the
   pinned SHA, review, update on approval
