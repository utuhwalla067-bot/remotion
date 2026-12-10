## Setup commands

```bash
# Install dependencies (uses Bun)
bun install

# Build all packages
bunx turbo run make

# Run tests and linting
bunx turbo run lint test

# Clean build artifacts
bun run clean

# Build a specific package
bunx turbo run make --filter='<package-name>'
```

Use `bunx` (not `npx`) to run package binaries.

The current Remotion version can be found in `packages/core/src/version.ts`. The next version should increment the patch version by 1.

## Coding style

- Keep things in one function unless they are composable or reusable.
- Do not extract single-use helpers preemptively. Inline the logic at the call site unless the helper is reused, hides a genuinely complex boundary, or has a clear independent name that improves the caller.

## Internal API optionality

When adding or reviewing TypeScript parameters, React props, or type/interface members, make new internal inputs preferably nullable (`T | null`), not optional (`?:`). Public exported APIs are exempt when requiring the input would be breaking.

## Pull requests

Use the `$pr` skill to create or update pull requests.

## Key services

- **Remotion Studio** (dev testbed): `cd packages/example && bun run dev` — starts at `http://localhost:3000`. This is the main dev UI for previewing video compositions.
- **Player testbed**: `cd packages/player-example && bun run dev` — for testing `@remotion/player` changes.
- **Docs site**: `cd packages/docs && bun run start` — Docusaurus dev server.

## Rendering test videos

From `packages/example`:

- `bunx remotion compositions` — list available compositions.
- `bunx remotion render <comp-id> --output ../../out/video.mp4` — render a video.
- `bunx remotion still <comp-id> --output ../../out/still.png` — render a still image.

## 2DpapercutWorld style — preset "Kertas Senja" (`/2d-papercut`)

For any animated story in the 2D papercut style (or when the user invokes `/2d-papercut`), use the master style system in `packages/example/src/2DpapercutWorld/` and follow its `STYLE_GUIDE.md` (start with §0) and the `2d-papercut` skill. STYLE ≠ CONTENT: the style is fixed, but story, theme, genre, characters and locations are free; create new characters/sets/props in `2DpapercutWorld/stories/<story>/` and do not force the example cast (Miu, Lola, Pak Kodok, Burung Biru, Kunang) or example sets. Do not recreate the style from scratch, and do not change existing character designs without an explicit instruction.
