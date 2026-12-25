# Project instructions

@C:\Users\genia\.codex\RTK.md

## RoomCove brand and motion

Read `DESIGN.md` and the relevant active brief under `asset-briefs/briefs/` before creating or modifying brand assets. The user's explicit fonts, palette, transparent background, and existing creative workflow take precedence over skill defaults.

For HTML-based animations and videos, use the project-local Hyperframes skills:

- `.agents/skills/hyperframes/SKILL.md`: composition authoring and timeline contract.
- `.agents/skills/gsap/SKILL.md`: motion, easing, stagger, and transform reference.
- `.agents/skills/hyperframes-cli/SKILL.md`: scaffolding, lint, validation, inspection, preview, and render commands.
- `.agents/skills/hyperframes-registry/SKILL.md`: discovery and wiring of effect components.
- `.agents/skills/website-to-hyperframes/SKILL.md`: website capture and video workflow, when a website-based video is requested.

Read `docs/tech/hyperframes.md` for project-specific precedence and workflow. Use Hyperframes as the preferred authoring method for new HTML motion compositions; preserve the existing Python renderer as a reproducible baseline and reuse the current registered layers. Keep new effect studies/versioned renders separate from existing deliverables.

The brand reveal stays silent, transparent, 13 seconds long, with its final 2.5 seconds matching the current static lockup. Do not change typography, gradients, geometry, or approved timing merely to follow a plugin example. Use `opacity` rather than `autoAlpha` in captured compositions, since the Hyperframes contract prohibits changing visibility.

Document checks actually performed. Do not claim that adding skills installed the CLI runtime or that catalog discovery proves a component renders correctly. Before using a registry item, inspect its source, adapt its colors/typography, and run the CLI checks on the resulting composition.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `rtk proxy graphify query "<question>"` when graphify-out/graph.json exists. Use `rtk proxy graphify path "<A>" "<B>"` for relationships and `rtk proxy graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `rtk proxy graphify update .` to keep the graph current (AST-only, no API cost).

Project-specific Graphify workflow: read [the local skill](.codex/skills/graphify/SKILL.md) and [docs/graphify.md](docs/graphify.md). Keep TMP, temporary tools, vendored skills, generated outputs, and media out of the active graph using .graphifyignore. The graph is a navigation aid: confirm relevant source lines before making changes, distinguish extracted facts from inferences, and keep existing brand rules authoritative. For documentation and file moves, refresh semantic content as well as AST content; `graphify update .` alone refreshes code only. Mapping does not authorize moving or deleting files; present a concrete cleanup list and obtain confirmation first.
