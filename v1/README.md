# v1 repro

## Setup

No build step is required. The wasm/js bundle is prebuilt.

## Repro (direct call, crashes in Bun)

```sh
bun repro.mjs
```

Expected behavior:
- **Node:** `node repro.mjs` completes without error.
- **Bun:** `bun repro.mjs` crashes with a segmentation fault (typically around 4k–5k iterations).

## Alternative repro (ccall method, also crashes)

```sh
bun repro-ccall.mjs
```

## Non-crashing variants

```sh
bun repro-ccall-local.mjs
```

## JSC flags

The crash disappears with the following flags:

```sh
JSC_useWasmIPInt=1 bun repro.mjs
JSC_useWasmOSR=0 bun repro.mjs
```

This suggests a JSC Wasm OSR/JIT issue.
