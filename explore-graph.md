# Explore Graph

Legend: status = planned | in-progress | done | blocked

## Tree (ASCII)

[R0] Bun null-reference in `RegisterExtensionFunctions` (wa-sqlite) [done | continue]
├─ [S1] SQLite-based reduction paths (focus) [in-progress | continue]
│  ├─ [S1.1] Minimize `extension-functions.c` [in-progress | continue]
│  │  ├─ [S1.1a] Start with 1-2 functions only [done | not root cause]
│  │  ├─ [S1.1b] Category pruning (math/string/soundex/etc) [done | redundant (1-function still repros)]
│  │  ├─ [S1.1c] Binary search for triggering function(s) [done | redundant (1-function still repros)]
│  │  ├─ [S1.1d] WA_SQLITE_MIN_EXTFUNCS in minimal open+register build [done | still crashes]
│  │  ├─ [S1.1e] Replace `extension-functions.c` with `register_min.c` [done | still crashes]
│  │  └─ [S1.1f] Replace `RegisterExtensionFunctions` with no-op [done | still crashes]
│  ├─ [S1.2] Micro-sqlite wasm build (strip JS libs) [in-progress | continue]
│  │  ├─ [S1.2a] Remove JS libraries (libvfs/libhook/libprogress/libauthorizer) [done | no repro so far]
│  │  ├─ [S1.2b] Minimal exports: open/close/register/malloc/free [done | no repro so far]
│  │  ├─ [S1.2c] Minimal JS harness (no wa-sqlite API) [done | no repro so far]
│  │  └─ [S1.2d] Add blob_open/busy_handler exports [done | no repro (even with runtime methods + libadapters)]
│  ├─ [S1.3] SQLite compile-flag reduction [in-progress | continue]
│  │  ├─ [S1.3a] Omit subsystems (FTS/JSON/RTREE/SESSION/etc) [in-progress | partial; still reproduces]
│  │  ├─ [S1.3b] Toggle memory/stack flags (growth/size) [done | reproduces]
│  │  ├─ [S1.3c] Toggle remaining SQLITE_* flags around extensions [planned | continue]
│  │  └─ [S1.3d] Aggressive omit set (trigger/view/vtab/etc) [blocked | compile errors]
│  ├─ [S1.5] Export list reduction [in-progress | continue]
│  │  ├─ [S1.5a] Minimal export list [done | no repro at 20k]
│  │  ├─ [S1.5b] Add-back single export (exports-10-plus-*) [done | mixed: some trigger Signal(4)]
│  │  ├─ [S1.5c] Toggle WASM_BIGINT=1 for failing exports [done | no repro at 20k]
│  │  └─ [S1.5d] WASM_BIGINT=1 threshold + add-backs [done | threshold 30–35; blob_open & busy_handler trigger even with exports-10]
│  ├─ [S1.6] CFILES add-back (libfunction) [done | libfunction.c triggers with blob_open]
│  │  ├─ [S1.6a] Remove main.c (stub main + JS init) [done | still reproduces]
│  │  ├─ [S1.6b] Init-only loop (no open) [done | no repro]
│  │  ├─ [S1.6c] Wasm structural diff (objdump) [done | no obvious diff]
│  │  ├─ [S1.6d] Direct export calls (no ccall) [done | still reproduces]
│  │  ├─ [S1.6e] sqlite3_open/sqlite3_close (no _v2) [done | no repro]
│  │  ├─ [S1.6f] sqlite3_open_v2 READWRITE-only [done | still reproduces]
│  │  ├─ [S1.6g] split open_v2 vs close_v2 [done | open_v2 triggers]
│  │  ├─ [S1.6h] open_v2 with NULL filename [done | still reproduces]
│  │  ├─ [S1.6i] open_v2 without sqlite3_initialize [done | different failure]
│  │  ├─ [S1.6j] bun/node compare runner [done | confirms bun-only]
│  │  ├─ [S1.6k] open_v2 optimization/aliasing sweep [in-progress | continue]
│  │     ├─ [S1.6k1] global -O1/-Os/-fno-strict-aliasing [done | all pass]
│  │     ├─ [S1.6k2] libfunction -O1 (others -Oz) [done | pass]
│  │     ├─ [S1.6k3] sqlite3 -O1 (libfunction -Oz) [done | pass]
│  │     ├─ [S1.6k4] libfunction -fno-strict-aliasing (others -Oz) [done | pass]
│  │     ├─ [S1.6k5] sqlite3 -fno-strict-aliasing (libfunction -Oz) [done | pass]
│  │     ├─ [S1.6k6] BINARYEN_SHRINK_LEVEL attempt [blocked | emcc setting unsupported]
│  │     └─ [S1.6k7] aliasing libfunction variant (tmp) [done | still passes]
│  │  ├─ [S1.6l] open+register minimal build without libfunction [done | Node/Bun pass]
│  │  ├─ [S1.6m] register_min + libfunction (-O1) [done | Node/Bun pass]
│  │  ├─ [S1.6n] register_min + libfunction (-fno-strict-aliasing) [done | Node/Bun pass]
│  │  ├─ [S1.6o] register_min + sqlite3 (-O1) [done | Node/Bun pass]
│  │  ├─ [S1.6p] register_min + sqlite3 (-fno-strict-aliasing) [done | Node/Bun pass]
│  │  ├─ [S1.6q] register_min without LTO [done | still reproduces]
│  │  ├─ [S1.6r] register_min with -Os [done | Node/Bun pass]
│  │  └─ [S1.6s] register_noop without libfunction [done | Node/Bun pass]
│  └─ [S1.4] Call-path variations (RegisterExtensionFunctions path) [done | dead-end (still reproduces)]
│     ├─ [S1.4a] open + register + close [done | reproduces]
│     ├─ [S1.4b] open + register (no close) [done | reproduces]
│     ├─ [S1.4c] register without open [done | different failure]
│     ├─ [S1.4d] direct wasm export call [done | reproduces]
│     ├─ [S1.4e] open_v2 + register + init (extension-functions minimal build) [done | Node pass, Bun segfault]
│     ├─ [S1.4f] sqlite3_open + register + init (register_min build) [done | Node pass, Bun segfault]
│     ├─ [S1.4g] sqlite3_open + close only (register_min build) [done | Node/Bun pass]
│     ├─ [S1.4h] sqlite3_open + wa_noop (no register) [done | Node/Bun pass]
│     ├─ [S1.4i] sqlite3_open + wa_noop (RegisterExtensionFunctions exported, not called) [done | Node/Bun pass]
│     ├─ [S1.4j] register_noop without open [done | Node/Bun pass]
│     ├─ [S1.4k] reuse single module (no reinstantiate) [done | Node/Bun pass]
│     ├─ [S1.4l] rename RegisterExtensionFunctions (wa_register_noop) [done | Node/Bun pass]
│     ├─ [S1.4m] call-site variations for RegisterExtensionFunctions [done | direct method + ccall method crash; alias/local/computed/reassign/ccall-local/cwrap pass]
│     ├─ [S1.4n] name variant RegisterExtensionFunctionsX [done | Node/Bun pass]
│     ├─ [S1.4o] receiver/shape variations [done | wrapper/prototype/dummy prop/preventExtensions avoid crash]
│     └─ [S1.4p] JSC flags (Wasm IPInt/OSR) [done | IPInt=1 and OSR=0 avoid crash]
└─ [W1] Non-sqlite wasm attempts [done | dead-end (no repro)]
   ├─ [W1.1] Emscripten-like module (approach-1) [done | no repro]
   ├─ [W1.2] Feature matrix + stress cases (approach-2) [done | no repro]
   ├─ [W1.3] wa-sqlite minimal harness (approach-3) [done | reproduces]
   ├─ [W1.4] ccall-style minimal module (approach-4) [done | no repro]
   ├─ [W1.5] Minimal Emscripten module (approach-5) [done | no repro]
   ├─ [W1.6] Emscripten open/register/close (approach-6) [done | no repro]
   ├─ [W1.7] Large export surface (approach-7) [done | no repro]
   ├─ [W1.8] addFunction/function-table stress (approach-8) [done | no repro]
   ├─ [W1.9] Minimal Emscripten module with i64/double exports [done | no repro]
   ├─ [W1.10] Minimal Emscripten module with blob/busy signatures [done | no repro]
   ├─ [W1.11] sqlite3 API stub (register_min + libfunction) [done | no repro]
   ├─ [W1.12] Minimal module with RegisterExtensionFunctions + open_like [done | no repro]
   └─ [W1.13] Large dummy-export module (600 funcs) + RegisterExtensionFunctions [done | no repro]

## Node Index

- [R0] done | continue — Root issue: Bun null-reference at `RegisterExtensionFunctions`.
- [S1] in-progress | continue — Keep sqlite, minimize and isolate the trigger.
- [S1.1] in-progress | continue — Reduce `extension-functions.c` surface (minimal function still reproduces); fully replacing with `register_min.c` or no-op still crashes.
- [S1.2] in-progress | continue — Strip wa-sqlite JS glue and exports (no repro so far).
- [S1.3] in-progress | continue — Reduce SQLite compile-time features (memory/stack toggles still reproduce).
- [S1.5] in-progress | continue — Reduce `EXPORTED_FUNCTIONS` list (int64/double exports trigger Signal(4) with `WASM_BIGINT=0`; with `WASM_BIGINT=1` threshold appears between 30–35 exports; `sqlite3_blob_open` and `sqlite3_busy_handler` trigger even with exports-10).
- [S1.6] done | libfunction.c triggers — Reduced CFILES matrix shows `libfunction.c` is required; removing it (keeping other extras) prevents the crash with `sqlite3_blob_open` and `sqlite3_busy_handler` exports (repro holds with `WASM_BIGINT=0`/`1`, persists with `DISABLE_EXTENSIONS=1`, and still reproduces with only `sqlite3.c` + `main.c` + `libfunction.c`; JS library not required when replaced with C stubs). Per-file tests show `-Oz` on `libfunction.c` is sufficient; `-fno-strict-aliasing` on `libfunction.c` avoids the crash; replacing `*(int*)pApp` with `memcpy` also avoids the crash at `-Oz`. Full build still crashes after memcpy fixes, even with `-O1`, global `-fno-strict-aliasing`, removing post-js libs, or replacing all libadapters with C stubs (see experiment notes). Node passes the same builds where Bun crashes. Stub `main` (no sqlite3_initialize) + JS init still reproduces, so `main.c` is not required; init-only loop (no open/close) is stable. `sqlite3_open`/`sqlite3_close` (no `_v2`) is stable, while `open_v2 + close` crashes and `open + close_v2` passes, so the crash tracks `sqlite3_open_v2` rather than close_v2 or flags. `sqlite3_open_v2` still crashes when called with a NULL filename, so it doesn’t depend on opening `:memory:`. Skipping `sqlite3_initialize` changes the failure mode (`call_indirect` signature mismatch) and does not reproduce the original crash. Open_v2 minimal repro is sensitive to `-Oz`: `-O1`/`-Os` pass in Bun, and `-fno-strict-aliasing` avoids the crash; compiling either `sqlite3.c` or `libfunction.c` at `-O1` avoids it; `-fno-strict-aliasing` on either translation unit also avoids it. In the open+register minimal build, removing `libfunction.c` eliminates the Bun crash, confirming it is required in that path too. In the register_min path, compiling either `libfunction.c` or `sqlite3.c` at `-O1`/`-Os`/`-fno-strict-aliasing` avoids the crash; removing LTO does not.
- [S1.4] done | dead-end — Call-path variations already explored; still reproduces (see `research/H007-standalone-min-repro/hypothesis.md`). Minimal build using `extension-functions.c` + `libfunction.c` + init reproduces Bun segfault while Node passes. `sqlite3_open` (non-v2) with register_min also reproduces, so open_v2 is not required for this path. Open/close without register passes, and register-no-open no-op passes, so the open+register call is required. Reusing a single module instance avoids the crash; repeated instantiation appears required. Renaming `RegisterExtensionFunctions` avoids the crash. Direct method calls to `module._RegisterExtensionFunctions` crash, while alias/local/computed/reassigned calls avoid the crash.
- [W1] done | dead-end — Non-sqlite wasm attempts did not reproduce (see `tasks/2026/01/schickling/2026-01-21-bun-sqlite/min-wasm-repro/worklog.md`); sqlite3 API stubs also do not reproduce.

## Experiment Notes (Latest per Branch)

- [S1.1] Replaced `extension-functions.c` with `tmp/register_min.c`; Bun still crashes while Node passes. No-op `RegisterExtensionFunctions` (including forward-declared sqlite3) still crashes. (`research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop-fwd.md`)
- [S1.2] Micro-sqlite (no wa-sqlite JS libs) remains stable even with blob/busy exports. (`research/H014-micro-sqlite-no-js-libs/experiments/2026-01-22-micro-sqlite-blob-busy.md`)
- [S1.3] Memory/stack flag changes do not remove the crash in full builds. (`research/H015-sqlite-compile-flags/experiments/2026-01-22-memory-stack-flags.md`)
- [S1.5] Export threshold persists with `WASM_BIGINT=1`; blob_open/busy trigger at small export counts. (`research/H017-export-list-reduction/experiments/2026-01-22-exports-10-plus-blob-busy-bigint.md`)
- [S1.6] `libfunction.c` is required, but compiling either `libfunction.c` or `sqlite3.c` at `-O1`/`-Os`/`-fno-strict-aliasing` removes the crash in the register_min path; removing libfunction also removes it. (`research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-libfunction-o1.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-libfunction-noalias.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-sqlite-o1.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-sqlite-noalias.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-os.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop-no-libfunction.md`)
- [S1.4] Open + register repros regardless of call style; open/close and open+noop pass; exporting register without calling also passes; register-no-open no-op passes; reuse single module passes; renaming RegisterExtensionFunctions passes, so repeated instantiation + open+register call (with original symbol) is required. Direct dot-call to `module._RegisterExtensionFunctions` crashes while alias/local/computed/reassign call sites pass. `module.ccall('RegisterExtensionFunctions', ...)` crashes, but `const ccall = module.ccall` avoids it; `module.cwrap(...).call` passes. `RegisterExtensionFunctionsX` does not reproduce. Changing receiver object or module shape (including `Object.preventExtensions`) avoids the crash. Disabling Wasm OSR or forcing the Wasm interpreter avoids the crash. (`research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-simple-open.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-close-simple-register-min.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-noop.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-noop-with-register-export.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-register-no-open-noop.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-reuse-module.md`, `research/H020-libfunction-trigger/experiments/2026-01-22-open-wa-register-noop.md`, `research/H021-register-callsite/experiments/2026-01-22-register-noop-callsite.md`, `research/H021-register-callsite/experiments/2026-01-22-register-noop-name-variant.md`, `research/H021-register-callsite/experiments/2026-01-22-register-noop-object-shape.md`, `research/H021-register-callsite/experiments/2026-01-22-jsc-flags.md`)
- [W1] Non-sqlite wasm attempts continue to pass, including sqlite3 API stubs, a minimal `RegisterExtensionFunctions` + `open_like` module, and a large dummy-export module. (`research/H020-libfunction-trigger/experiments/2026-01-22-register-min-sqlite-stub.md`, `research/H021-register-callsite/experiments/2026-01-22-register-callsite-minimal-module.md`, `research/H021-register-callsite/experiments/2026-01-22-register-callsite-many-functions.md`)

## Experiments by Branch

- [S1.1] `extension-functions.c` minimization
  - `research/H013-min-extension-functions/experiments/2026-01-22-min-func-loop.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-min-extfuncs.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop-fwd.md`
- [S1.2] micro-sqlite without wa-sqlite JS libs
  - `research/H014-micro-sqlite-no-js-libs/experiments/2026-01-22-micro-sqlite-loop.md`
  - `research/H014-micro-sqlite-no-js-libs/experiments/2026-01-22-micro-sqlite-blob-busy.md`
- [S1.3] compile-flag reductions
  - `research/H015-sqlite-compile-flags/experiments/2026-01-22-memory-stack-flags.md`
  - `research/H015-sqlite-compile-flags/experiments/2026-01-22-omit-fts5-bytecode.md`
  - `research/H015-sqlite-compile-flags/experiments/2026-01-22-session-only-build-failure.md`
  - `research/H015-sqlite-compile-flags/experiments/2026-01-22-omit-more-features-failed.md`
- [S1.5] export list reductions
  - `research/H017-export-list-reduction/experiments/2026-01-22-min-export-list.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-exports-10-plus-variants.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-exports-10-plus-int-double.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-wasm-bigint-toggle.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-wasm-bigint-full-exports.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-wasm-bigint-export-threshold.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-exports-30-plus-blob-busy.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-exports-10-plus-blob-busy-bigint.md`
  - `research/H017-export-list-reduction/experiments/2026-01-22-min-exports-bind-int64-no-crash.md`
- [S1.6] CFILES add-backs
  - `research/H020-libfunction-trigger/experiments/2026-01-22-libfunction-matrix.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-libadapters-stub-no-js.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-libfunction-stub-matrix.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-optimization-levels.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-libfunction-oz-perfile-aliasing.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-full-build-memcpy-fix.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-full-build-cfiles-isolation.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-nonsqlite-libfunction-stub.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-main-noop-init.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-main-noop-init-only.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-wasm-objdump-diff.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-close-direct.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-close-simple.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-readwrite.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-split.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-null.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-no-init.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-node-bun-compare-runner.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-o1.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-os.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-fno-strict-aliasing.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-perfile-libfunction-o1.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-perfile-libfunction-oz.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-perfile-libfunction-noalias.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-perfile-sqlite-noalias.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-binaryen-shrink-level.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-v2-aliasing-variant.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-no-libfunction.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-libfunction-o1.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-libfunction-noalias.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-sqlite-o1.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-sqlite-noalias.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-nolto.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-min-os.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-register-noop-no-libfunction.md`
- [S1.4] call-path variations
  - `research/H007-standalone-min-repro/experiments/2026-01-22-register-no-open.md`
  - `research/H007-standalone-min-repro/experiments/2026-01-22-open-register-no-close.md`
  - `research/H007-standalone-min-repro/experiments/2026-01-22-direct-register.md`
  - `research/H007-standalone-min-repro/experiments/2026-01-22-direct-register-no-open.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-extension-functions.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-init-simple-open.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-close-simple-register-min.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-noop.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-noop-with-register-export.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-register-no-open-noop.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-register-reuse-module.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-open-wa-register-noop.md`
  - `research/H021-register-callsite/experiments/2026-01-22-register-noop-callsite.md`
  - `research/H021-register-callsite/experiments/2026-01-22-register-noop-name-variant.md`
  - `research/H021-register-callsite/experiments/2026-01-22-register-noop-object-shape.md`
  - `research/H021-register-callsite/experiments/2026-01-22-jsc-flags.md`
- [W1] non-sqlite wasm attempts
  - `research/H008-no-sqlite-ccall/experiments/2026-01-22-ccall-module.md`
  - `research/H009-emscripten-min-module/experiments/2026-01-22-emscripten-loop.md`
  - `research/H010-emscripten-open-register/experiments/2026-01-22-open-register-loop.md`
  - `research/H011-emscripten-many-exports/experiments/2026-01-22-many-exports-loop.md`
  - `research/H012-emscripten-addfunction/experiments/2026-01-22-addfunction-loop.md`
  - `research/H018-emscripten-min/experiments/2026-01-22-min-module-runtime.md`
  - `research/H019-emscripten-blob/experiments/2026-01-22-blob-signatures.md`
  - `research/H020-libfunction-trigger/experiments/2026-01-22-register-min-sqlite-stub.md`
  - `research/H021-register-callsite/experiments/2026-01-22-register-callsite-minimal-module.md`
  - `research/H021-register-callsite/experiments/2026-01-22-register-callsite-many-functions.md`
