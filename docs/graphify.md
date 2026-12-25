# Graphify project navigation

The project uses Graphify 0.9.84, already installed through uv, with the matching Codex skill at [SKILL.md](../.codex/skills/graphify/SKILL.md) and bundled references. The upstream project is [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify). The project installation registered guidance in AGENTS.md and a Codex hook-check entry; this runtime documents that hook as an intentional no-op, so AGENTS.md supplies conversation guidance.

## Using the map in conversations

Use `rtk proxy graphify query "<question>"` for project questions, `rtk proxy graphify path "<A>" "<B>"` for connections, and `rtk proxy graphify explain "<concept>"` for focused context. Read the returned source locations before editing. A graph describes relationships; it never authorizes reorganizing or deleting files.

Outputs are [graph.json](../graphify-out/graph.json), [GRAPH_REPORT.md](../graphify-out/GRAPH_REPORT.md), and [graph.html](../graphify-out/graph.html). They are generated local files. [.graphifyignore](../.graphifyignore) excludes the historical archive, temporary dependencies, installed skills, generated deliverables, font binaries, and media. This first graph covers active text and build code, not image contents or all deliverable files.

## Keeping the graph current

After code changes, run `rtk proxy graphify update .` for local AST extraction. After changing briefs, documentation, or file locations, use the installed skill to refresh semantic extraction and rebuild the graph. Do not confuse an AST-only update with a complete documentation refresh. Preserve explicit source references and confidence labels; verify potential cleanup candidates in the source.

Semantic extraction for the initial graph uses the coding agents in this conversation. No external model API or cloud graph service is required. Agent token usage is not exposed by this host, so any zero token counters in generated reports mean unavailable accounting, not zero session cost.

## Initial coverage limits

Graphify detection skips `brand/tokens.css` because its filename triggers the sensitive-file heuristic. This CSS file remains authoritative for design tokens and should be read directly when needed. The graph also includes external Python import references without indexing those external library implementations.
