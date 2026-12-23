# GitHub Copilot prompts for Bake & Bites

## Setup
1. Create an empty folder and open it in VS Code.
2. Save `design.md` in the root. Add your project document as `brief.md`.
3. Save the block below as `.github/copilot-instructions.md`.
4. Open Copilot Chat in **Agent** mode.

## copilot-instructions.md
```
Follow design.md for every page, style and business rule. If brief.md disagrees with design.md, design.md wins.
Stack: React, Vite, TypeScript, Tailwind, React Router, Recharts, lucide-react.
Keep data in src/data as typed JSON. Label sample data. Never include cost or margin figures.
Use the design tokens only; no new colours or fonts.
After each task run the build, fix all errors, and list what you changed.
```

## Master prompt
```
Read design.md and brief.md fully. Build the Bake & Bites website: an export-first coffee company with a cafe, focused on logistics and supply chain.

Work in the phases below. First show me a short plan and file structure. Then do Phase 1 only and stop for my review.

1. Project setup, fonts, design tokens, layout, header, footer, routing
2. Typed data files and seed data
3. Home, including the "Follow a lot" route line
4. Coffee, Bites, search, filters, pairing links, cart and combo discount
5. Supply chain and Inventory
6. Shipping, Export and Compliance
7. Insights and Cafe
8. Responsive, accessibility and performance pass

Do not invent real certifications, clients or statistics. Mark every placeholder.
```

## Phase prompts
**Phase 1**
```
Do Phase 1 from design.md sections 3, 4 and 8. Set CSS variables, Instrument Serif and Instrument Sans, the type scale and section spacing. Create empty pages for all routes.
```
**Phase 2**
```
Create types and JSON for design.md section 7: 12 coffees, 26 bites, at least 8 green lots, 10 roasted batches, stock movements and 5 shipments. IDs must cross-reference. Include one low-stock and one expiring item.
```
**Phase 3**
```
Build Home. The route line must work by mouse, keyboard and touch, and turn vertical on mobile.
```
**Phase 4**
```
Build Coffee, Bites and the cart as in sections 5 and 6. Add tests for the combo discount and for blocking bites outside the local zone.
```
**Phase 5**
```
Build Supply chain and Inventory. Calculate availability and status from the data, not by hand. Add search, filters, sort and CSV export.
```
**Phase 6**
```
Build Shipping (calculator, tracking), Export (tiers, sample kit, document pack, validated inquiry form) and Compliance.
```
**Phase 7**
```
Build Insights and Cafe using section 5. Give each chart a text table alternative.
```
**Phase 8**
```
Audit every page against sections 3 and 9 at 360, 768 and 1440px. List problems first, then fix them.
```

## When something looks wrong
```
This does not match design.md section [number]. Problem: [what you see]. Fix only this and change nothing else.
```
