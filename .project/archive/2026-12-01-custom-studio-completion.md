# Plan: Complete Bingooo Custom Studio (/customize)

> **Phase 2 Plan** following user request ("custom studio is not ready can you make that") and confirmations (generate clean studio-lit garment mockups for missing admin photos + add direct Save / Bulk Quote Inquiry submission alongside WhatsApp Quote).

---

## Goals & Acceptance Criteria
1. **Complete Studio Mockup Coverage:** No garment or color in Custom Studio shows `"Garment photo in preparation"` when admin photos are missing (`HOODIE`, `T-SHIRT`, `POLO`, or local dev). Real admin-uploaded photos (e.g., `OVERSIZED` Black/White/Beige) continue rendering unchanged; missing photos automatically render crisp color-tinted studio garment mockups (`apps/frontend/public/studio/*.png`).
2. **Storybook Editorial Design Alignment:** Replace remaining legacy `#0A0A0A` / `#E5E5E5` / `bg-white` brutalist styling across `CustomizerPage.tsx` and modals with the Bingooo Storybook Editorial design tokens (`#F7EEDB`, `#FAF6EE`, `#0F3540`, `#DDD3C5`, `#E6321C`, `Kaushan Script` + `Manrope`).
3. **Interactive Studio Controls:** Keep PNG upload (Front Center, Front Left Chest, Back), add Vertical Position (`offsetY`) + Scale sliders + Reset controls, and merge default style size-measurement charts (`in` / `cm`) when stored measurements are empty.
4. **Direct Quote & Design Save Flow:** Add a direct **Submit Custom / Bulk Quote** modal calling `POST /api/v1/customizations/requirements` (and `POST /api/v1/customizations` when authenticated) alongside **WhatsApp Quote**, displaying confirmation ID and summary.
5. **Preserve Invariants:** Do not break `apps/backend/test/run-studio-config-test.ts` or `studio-config.ts` server validation rules.

---

## Files to Create / Modify
1. `apps/frontend/public/studio/{tshirt,hoodie,polo}-{front,back}.png` — Crisp 1:1 transparent-background white studio garment PNGs processed via `sharp`.
2. `apps/frontend/src/components/studio/studioDefaults.ts` — Studio mockup path map, fallback starter garments, and default measurement charts (`in`/`cm`) per `GarmentStyle`.
3. `apps/frontend/src/components/studio/GarmentStage.tsx` — Render color-tinted transparent studio garment fallback when `photoUrl === ''` while preserving admin-uploaded photos untouched.
4. `apps/frontend/src/pages/CustomizerPage.tsx` — Full Storybook redesign, vertical position control, measurement fallback merge, fallback catalog safety, and direct Quote / Save Design modal + API integration.
5. `apps/backend/data/store.json` — Clear stale `/real-fit-*.jpg` placeholders from local `customizer_config` so local dev uses clean studio mockups.
6. `BRAIN.md` — Update changelog after verification & deployment.
