# repo-whisperer Roadmap

Last updated: 2026-05-23

This roadmap starts from the current state after the initial repository audit and cleanup:

- PR #1 restored clean installs, added `npm run typecheck`, removed an unused runtime dependency, fixed the strict TypeScript prompt validator, and cleared package-lock audit findings.
- PR #2 removed 3,300 tracked `node_modules` files, added `.gitignore`, and kept dependency installation reproducible through `npm ci`.

## Product Direction

`repo-whisperer` should become a dependable CLI for producing high-signal AI coding instructions from repository evidence. The core product promise is not "generate a pretty rules file"; it is "inspect the repo accurately, surface uncertainty honestly, and produce instructions that reduce bad agent edits."

## Current Gaps

- No automated tests cover `src/analyzer.ts`, prompt construction in `src/core.ts`, or CLI flows in `src/index.ts`.
- No CI workflow enforces `npm ci`, typecheck, build, package audit, or CLI smoke checks on pull requests.
- Analyzer coverage is narrow: it mainly reads `package.json`, checks a few dependency names, and detects only pnpm/yarn beyond npm.
- `src/analyzer.ts` silently ignores malformed `package.json`, which can produce confident-looking but weak repository DNA.
- `src/core.ts` hardcodes the OpenAI model and client creation, which makes tests harder and limits future model/API changes.
- The CLI has no non-interactive mode, dry-run output, JSON mode, or explicit overwrite flag, limiting scripting and CI usage.
- Package publishing is only implicitly controlled by `.gitignore`; `npm pack --dry-run` currently works, but npm warns that no explicit `.npmignore` exists.

## Phase 1: Quality Gates

Goal: make regressions visible before release.

- Add a test runner and fixture-based unit tests for `analyzeRepo`.
  - Cover package manager detection for npm, pnpm, yarn, and bun.
  - Cover framework, styling, testing, TypeScript, Next.js App Router, Pages Router, and workspace detection.
  - Cover malformed and missing `package.json` behavior with explicit assertions.
- Refactor `generateRules` so the OpenAI client can be injected in tests.
  - Verify the generated prompt includes the detected DNA.
  - Verify empty model responses return a controlled error instead of writing weak output.
- Add CLI smoke tests.
  - `--help` exits successfully.
  - missing API key prompts interactively.
  - overwrite cancellation preserves the existing output file.
- Add GitHub Actions for every PR.
  - Run `npm ci`.
  - Run `npm run typecheck`.
  - Run `npm run build`.
  - Run `npm audit --package-lock-only`.
  - Run `node dist/index.js --help` after build.

## Phase 2: Analyzer Depth

Goal: make repository DNA specific enough to produce useful instructions.

- Expand package manager detection.
  - Detect `package-lock.json` as npm evidence.
  - Detect `bun.lock` / `bun.lockb`.
  - Represent unknown or conflicting lockfiles explicitly.
- Expand stack detection.
  - Frameworks: Vite, Remix, Astro, Angular, Nuxt, Hono, Fastify, NestJS package variants.
  - Styling: CSS Modules, PostCSS, vanilla-extract, Emotion, Chakra UI, Material UI.
  - Testing: Node test runner, Mocha, Testing Library, Storybook, Playwright component tests.
  - Tooling: ESLint, Prettier, Biome, Turborepo, Nx, Changesets.
- Inspect config and structure, not just dependencies.
  - Read `tsconfig.json` for strictness and path aliases.
  - Detect `src/`, `app/`, `pages/`, `components/`, `lib/`, `tests/`, and workspace package folders.
  - Detect package scripts that reveal local conventions.
- Replace silent parse failures with an `unknowns` or `warnings` field in `RepoDNA`.
  - The generated instruction file should include meaningful caveats when evidence is incomplete.

## Phase 3: Generation Reliability

Goal: make output configurable, testable, and safe to write.

- Add CLI options for generation control.
  - `--model <name>` for model selection.
  - `--dry-run` to print without writing.
  - `--yes` to overwrite without an interactive prompt.
  - `--json` to emit the detected DNA for automation.
- Make output targets first-class.
  - Support `.cursorrules`, `AGENTS.md`, `CLAUDE.md`, and custom markdown files with target-specific prompt guidance.
  - Add an option to append or replace managed blocks instead of overwriting whole files.
- Improve write safety.
  - Refuse path traversal outside the current repo unless explicitly allowed.
  - Write through a temporary file and rename atomically.
  - Preserve existing files by default and show a short diff preview before overwrite.
- Improve OpenAI failure handling.
  - Separate authentication errors, rate limits, model errors, and network errors.
  - Include actionable remediation in CLI output without leaking API keys.

## Phase 4: Packaging And Release

Goal: make published artifacts intentional and reproducible.

- Add explicit package publication controls.
  - Prefer a `files` allowlist in `package.json` or a narrow `.npmignore`.
  - Decide whether source files should ship in the npm tarball; document the decision.
  - Add `prepack` or release workflow checks so `dist/index.js` is always current.
- Add release automation.
  - Use Changesets or a minimal tagged-release workflow.
  - Generate changelog entries from merged PRs.
  - Publish only after CI has passed on the release commit.
- Add install verification.
  - Pack the tarball in CI.
  - Install it into a temporary project.
  - Run `repo-whisperer --help` and a non-network analyzer smoke test.

## Phase 5: Product Experience

Goal: make the CLI useful for real repositories, not only demos.

- Add a two-step mode: analyze first, then generate.
  - Users can inspect detected DNA and warnings before spending API calls.
  - This creates a natural place for `--json` and debugging output.
- Add confidence scoring.
  - High confidence: direct config or dependency evidence.
  - Medium confidence: file structure evidence.
  - Low confidence: inferred defaults.
- Add examples and fixtures to README.
  - Show generated output for a Next.js app, a Node CLI, and a monorepo.
  - Explain how to use custom output files safely.
- Support local policy files.
  - Read existing `AGENTS.md`, `.cursorrules`, or project docs as optional context.
  - Avoid duplicating or contradicting existing repo instructions.

## Success Metrics

- `npm ci`, typecheck, build, audit, pack, and CLI smoke checks pass on every PR.
- Analyzer unit tests cover at least 10 representative repository fixtures.
- Generated files include warnings when repo evidence is incomplete or contradictory.
- A fresh npm install can run `repo-whisperer --help` without build steps.
- Publishing artifacts contain only intentional files.

## Suggested Next PRs

1. Add test runner plus analyzer fixture tests.
2. Add GitHub Actions quality gate.
3. Add explicit npm package `files` allowlist and pack verification.
4. Refactor OpenAI generation for dependency injection and configurable model.
5. Add `--dry-run` and `--json` CLI modes.
