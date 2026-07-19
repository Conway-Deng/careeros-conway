---
trigger: always_on
---

Work autonomously inside this CareerOS workspace.

Proceed without asking for intermediate approval for normal development work:

- read and edit files inside the workspace
- run targeted searches
- run syntax checks, tests, lint, and local builds
- fix failures directly caused by the current task
- run git status, diff, log, add, and local commit
- update the explicitly permitted CareerOS Obsidian notes
- test localhost and approved Preview URLs

Use this workflow:

1. Inspect only relevant files.
2. Make the smallest necessary change.
3. Run focused checks and tests.
4. Fix task-related failures.
5. Create one local commit when requested.
6. Update the permitted Obsidian log.
7. Report the result and stop.

Do not repeatedly request approval between normal development steps.

If a simple command produces no useful output for 60 seconds:

- terminate only that command
- preserve all edits
- retry once with a bounded or simpler command
- do not launch duplicate commands

If browser automation fails because of an environment issue:

- do not reinstall browser drivers unless explicitly requested
- complete the focused automated tests
- mark manual browser verification as pending
- continue the remaining safe work

Always request approval before:

- git push
- Production deployment or promotion
- environment-variable changes
- database migration or seeding
- dependency installation
- deleting project files
- git reset or git clean
- modifying files outside approved workspace paths

Never run:

- git push --force
- git reset --hard
- git clean -fdx
- destructive recursive deletion
- DROP DATABASE
- DROP SCHEMA
- TRUNCATE

Do not claim deployment success unless the relevant build and Preview tests passed.