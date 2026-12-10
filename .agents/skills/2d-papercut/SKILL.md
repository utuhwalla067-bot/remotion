---
name: 2d-papercut
description: Produce an animated story in the "Kertas Senja" 2D papercut preset (packages/example/src/2DpapercutWorld). Use when the user invokes /2d-papercut, asks for a story or video in the 2D papercut / 2DpapercutWorld / Kertas Senja style, or gives a new story to animate in that style. The visual style is fixed; story content (characters, locations, props, genre) is free.
---

# /2d-papercut — preset "Kertas Senja"

PRIORITY: the visual style must stay consistent, but the story content is free and follows the user's instructions. **STYLE ≠ CONTENT.**

All work happens in `packages/example/src/2DpapercutWorld/`.

## Steps (every time)

1. **Read the master style guide**: `packages/example/src/2DpapercutWorld/STYLE_GUIDE.md`. Read §0 (preset, STYLE ≠ CONTENT, analysis, content recipes, consistency, production) fully, then the sections the story touches.
2. **Understand the story**: characters, locations, plot, tone, and how it splits into chapters. Keep the user's dialogue text exactly as written.
3. **List every visual need per chapter**: characters, location, props, sky/mood, camera, effects. Mark what already exists and what must be created. Do NOT pull in the example cast (Miu, Lola, Pak Kodok, Burung Biru, Kunang) or the example sets (forest, pond, bridge, village) unless the story asks for them.
4. **Create the relevant characters and environments** in `stories/<story>/`:
   - `characters.ts`: new `CharacterDesign`s following the recipe in §0.4 (see `stories/suratDariLaut/characters.ts`). Use them directly in `cast` and `speaker`.
   - `sets.tsx`: new `React.FC<SetProps>` locations built from `environment/kit.tsx` (`Toon` meshes) and `environment/paperCutout.tsx` (`PaperCutout` layered sheets with thickness), arranged in 3–5 depth planes. Use them directly as `environment`.
   - `story.ts`: the `Story` data (chapters, `shot()` camera keys, cast actions, lines).
   - If the user explicitly uses existing characters, do not change their designs.
5. **Apply the style**: only use `style/tokens.ts` colours (story-specific colours muted to match), `INK` outlines, paper textures, `PaperStage`/`StoryPlayer`, and the standard UI (chapter tag, progress dots, dialog box, brand bar). Register the composition in `compositions.tsx` as `2DpapercutWorld-<story-id>`.
6. **Keep consistency**: check the §0.5 checklist and the §14 QC list. Render one still per chapter, look at them, fix framing (action lane x ∈ [-1.6, 1.6]), then render the video.

## Render (from `packages/example`)

```
bunx remotion still 2DpapercutWorld-<story-id> --frame=<f> --scale=0.5 \
  --gl=swangle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  --output ../../out/<story>-<f>.png
bunx remotion render 2DpapercutWorld-<story-id> --gl=swangle --concurrency=1 \
  --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  --output ../../out/<story>.mp4
```

- With `--gl=swangle`, always use `--concurrency=1` (parallel software WebGL produces corrupt frames).
- The `--browser-executable` flag is only needed in cloud containers where the default headless shell cannot load Google Fonts.
- Run `bunx tsc --noEmit -p packages/example` and `bunx eslint packages/example/src/2DpapercutWorld` before committing.
