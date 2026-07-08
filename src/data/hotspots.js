// Maps a physical region of the 3D scene ("hotspot") to the catalog items it
// represents. Clicking a tagged mesh looks up its hotspotId here and shows
// every bundled item together — e.g. a bay wall bundles the lumber/OSB/foam/
// screws/tape that actually built it, since those aren't separately clickable
// once assembled. Every COST_ITEMS id must appear in exactly one bundle here,
// UNLESS it's intentionally list-only (no independent 3D form) — see
// LIST_ONLY_ITEM_IDS below. costCatalog.js's item count must equal the sum of
// bundle item counts + LIST_ONLY_ITEM_IDS.length (checked by a dev-time assertion
// in main.js so a forgotten item fails loudly instead of silently vanishing).

export const HOTSPOT_BUNDLES = {
  'bay-wall': {
    label: 'Bay Wall Construction',
    itemIds: [
      'lumber-2x4-15ft',
      'lumber-2x4-9ft',
      'lumber-2x4-10ft',
      'osb-sheets',
      'acoustic-foam-panels',
      'structure-screws',
      'drywall-screws',
      'double-sided-tape',
    ],
  },
  'screen-assembly': {
    label: 'Screen & Impact System',
    itemIds: ['impact-screen', 'better-bumpers', 'top-curtain-fabric', 'pine-boards-1x10', 'staple-gun'],
  },
  'hitting-mat': {
    label: 'Hitting Mat',
    itemIds: ['hitting-mats'],
  },
  turf: {
    label: 'Artificial Turf',
    itemIds: ['artificial-turf'],
  },
  'launch-monitor': {
    label: 'Launch Monitor',
    itemIds: ['launch-monitor', 'launch-monitor-case'],
  },
  'pc-station': {
    label: 'PC Station',
    itemIds: ['pc-tower', 'pc-monitor', 'usb-extension', 'hdmi-cord', 'power-strip', 'cable-raceway', 'side-table-lumber', 'fsx-play-software'],
  },
  projector: {
    label: 'Projector & Mount',
    itemIds: ['projector', 'projector-mount'],
  },
  'bay-spotlight': {
    label: 'Hitting Zone Spotlight',
    itemIds: ['spotlights'],
  },
  chairs: {
    label: 'Lounge Seating',
    itemIds: ['folding-chairs'],
  },
  'lounge-floor': {
    label: 'Lounge Flooring',
    itemIds: ['rubber-flooring'],
  },
  'track-lighting': {
    label: 'Lounge Lighting',
    itemIds: ['led-strip-lights', 'track-lighting'],
  },
};

// Items with no independent 3D form once installed — priced/described only in
// the full cost panel, never a clickable hotspot.
export const LIST_ONLY_ITEM_IDS = [];

export function getBundle(hotspotId) {
  return HOTSPOT_BUNDLES[hotspotId];
}

// Dev-time guard: every catalog item must be reachable from a 3D hotspot or
// explicitly marked list-only, so a forgotten item fails loudly instead of
// silently vanishing from the interactive scene.
export function assertCatalogCoverage(costItems) {
  const bundled = new Set(Object.values(HOTSPOT_BUNDLES).flatMap((b) => b.itemIds));
  const listOnly = new Set(LIST_ONLY_ITEM_IDS);
  const missing = costItems.filter((item) => !bundled.has(item.id) && !listOnly.has(item.id));
  if (missing.length) {
    throw new Error(`Uncovered catalog items (add to a hotspot bundle or LIST_ONLY_ITEM_IDS): ${missing.map((i) => i.id).join(', ')}`);
  }
}
