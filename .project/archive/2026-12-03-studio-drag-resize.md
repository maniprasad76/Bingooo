# Plan: Interactive Finger & Mouse Draggable / Resizable Artwork in Custom Studio

## Confirmed Scope
- Make uploaded Custom Studio artwork (front center, left chest, and back) directly **movable and resizable with mouse on desktop and touch/fingers on mobile** inside `GarmentStage.tsx`.
- Support 2D placement (`offsetX`, `offsetY`) and dynamic resizing (`scale` `0.4x–1.8x`) via:
  1. Single-pointer drag anywhere on the artwork (`PointerEvent` with `touch-action: none` so mobile browsers drag the design instead of scrolling the page).
  2. Dedicated tactile bottom-right resize knob handle (drag to scale smoothly) and top-left `Move` icon indicator.
  3. Two-finger pinch gesture on touch screens for smooth mobile resizing.
  4. Bidirectional sync with horizontal, vertical, and size sliders + Reset / Center button in `CustomizerPage.tsx`.
- Serialize `offsetX`, `offsetY`, and `scale` cleanly in custom quote/order payloads.

## Files to Modify
1. `apps/frontend/src/components/studio/GarmentStage.tsx`:
   - Extend `StageArtwork` with `offsetX?: number`.
   - Extract a single shared `DraggableArtwork` subcomponent handling pointer drag (normalized to `stageRef` bounding box so finger tracking is 1:1 on every screen size), corner-handle resize, and subtle selection outline + `Move` / resize icon handles.
   - Enable drag/resize identically on both uploaded garment photo mode and the fallback Studio Frame mode (`!photoUrl`).
2. `apps/frontend/src/pages/CustomizerPage.tsx`:
   - Add `offsetX: number` to `UploadedArtwork` (`default: 0`) and pass `onChangeArtwork` into `<GarmentStage />`.
   - Auto-select newly uploaded artwork on stage so drag/resize handles are immediately discoverable, clear selection when tapping empty stage, and add Horizontal (`X`) + Vertical (`Y`) + Size sliders (`0.4–1.8`) + quick Center/Reset actions.
3. `apps/frontend/e2e/storefront.e2e.mjs`:
   - Add an E2E test uploading a PNG on `/customize` (or verifying draggable stage handles + pointer drag changes position without page errors).

## Verification
- `npm run lint -w apps/frontend` (0 errors, 0 warnings)
- `npm run typecheck` (0 errors)
- `npm run build -w apps/frontend`
- `npm run test:e2e -w apps/frontend`
- Playwright visual & pointer-drag verification on `/customize` (`1440×900` desktop & `375×812` mobile) confirming drag + resize updates coordinates and screenshots show crisp draggable UI handles.
