# Bun Wasm crash repro (RegisterExtensionFunctions)

This repo contains minimal repros for a Bun crash when calling an Emscripten-exported wasm function via a direct method call on the module object.

## Versions

- `v1/`: current minimal repro (sqlite wasm + direct export call)

## Explore graph

See `explore-graph.md` for a condensed view of the exploration tree and decisions.
