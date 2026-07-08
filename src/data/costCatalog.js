// Transcribed line-for-line from the Brookside Golf Simulator pitch doc
// ("Full Equipment & Build Proposal", prices as of May 2026). Every dollar
// in that document appears here exactly once — this file is the single
// source of truth the 3D hotspots and the cost panel both read from.

export const CATEGORIES = {
  framing: '1. Structural Framing',
  'screen-impact': '2. Screen & Impact System',
  'launch-monitor': '3a. Launch Monitor',
  software: '3b. Simulation Software',
  computers: '3c. Computers',
  projection: '3d. Projection',
  cables: '3e. Cables & Accessories',
  flooring: '4. Flooring',
  furniture: '5. Furniture & Sim Stations',
  lighting: '6. Lighting',
};

// category order for the cost panel, matching the pitch doc's structure
export const CATEGORY_ORDER = [
  'framing',
  'screen-impact',
  'launch-monitor',
  'software',
  'computers',
  'projection',
  'cables',
  'flooring',
  'furniture',
  'lighting',
];

export const COST_ITEMS = [
  // 1. Structural Framing
  { id: 'lumber-2x4-15ft', category: 'framing', name: "15' 2×4 lumber", unitPrice: 8.78, qty: 3, total: 26.34, description: 'Tall vertical framing members — used where full ceiling height is needed, particularly for the front face of the bay enclosure walls.', link: 'https://www.homedepot.com/p/2-in-x-4-in-x-16-ft-2-Premium-Grade-SPF-Dimensional-Lumber-6091/314753893' },
  { id: 'lumber-2x4-9ft', category: 'framing', name: "9' 2×4 lumber", unitPrice: 5.42, qty: 20, total: 108.40, description: 'Standard horizontal and vertical framing members throughout the bay partition walls and front enclosure wall.', link: 'https://www.homedepot.com/p/2-in-x-4-in-x-10-ft-2-Premium-Grade-SPF-Dimensional-Lumber-6091/314732316' },
  { id: 'lumber-2x4-10ft', category: 'framing', name: "10' 2×4 lumber", unitPrice: 5.42, qty: 17, total: 92.14, description: 'Additional framing for the bay dividers, ceiling nailers, and any extra blocking needed.', link: 'https://www.homedepot.com/p/2-in-x-4-in-x-10-ft-2-Premium-Grade-SPF-Dimensional-Lumber-6091/314732316' },
  { id: 'osb-sheets', category: 'framing', name: 'OSB sheets (4×8 ft, 7/16")', unitPrice: 9.38, qty: 15, total: 140.70, description: 'Structural sheathing panels that cover the 2×4 framing to form the actual wall surface in each bay — screwed directly to the studs.', link: 'https://www.homedepot.com/p/OSB-7-16-Application-as-4ft-X-8-ft-Sheathing-Panel-386081/202106230' },
  { id: 'top-curtain-fabric', category: 'framing', name: 'Top curtain fabric', unitPrice: 76.50, qty: 1, total: 76.50, description: 'Fabric panel hung at ceiling level above the screens — closes off the top gap between the screen and the ceiling to contain high shots and block ambient light bleed.', link: 'https://fabricwholesaledirect.com/products/cotton-polyester-broadcloth-44-45-inch-fabric?variant=39460339712115' },
  { id: 'pine-boards-1x10', category: 'framing', name: '1×10 pine boards', unitPrice: 12.48, qty: 4, total: 49.92, description: 'Used for the screen frame surround and any trim work around the screen mount — gives the screen edge a clean, finished look.', link: 'https://www.homedepot.com/p/1-in-x-8-in-x-10-ft-Premium-Kiln-Dried-Square-Edge-Whitewood-Common-Board-914843/100023667' },
  { id: 'acoustic-foam-panels', category: 'framing', name: 'Acoustic foam panels (pyramid, 2")', unitPrice: 55.99, qty: 11, total: 615.89, description: 'Black pyramid-texture foam panels that line all interior bay walls and ceilings — absorb ball impact sound, prevent echo, give bays the signature dark matte finish.', link: 'https://www.amazon.com/Focusound-Acoustic-Panels-Double-Side-Adhesive/dp/B0F4K2457C' },
  { id: 'structure-screws', category: 'framing', name: 'Structure screws (3", star drive)', unitPrice: 29.98, qty: 1, total: 29.98, description: 'Heavy-duty construction fasteners for all 2×4 framing connections — stronger and more reliable than nails for this application.', link: 'https://www.homedepot.com/p/Grip-Rite-9-x-3-in-Star-Drive-Dual-Flat-Head-Gold-Coarse-Construction-Screws-5-lb-Box-3GCS5/204959271' },
  { id: 'drywall-screws', category: 'framing', name: 'Drywall screws (1-5/8", coarse)', unitPrice: 19.97, qty: 1, total: 19.97, description: 'Smaller screws for attaching OSB panels to the 2×4 framing — drywall screws work well for panel-to-stud connections.', link: 'https://www.homedepot.com/p/Grip-Rite-6-x-1-5-8-in-2-Phillips-Bugle-Head-Coarse-Thread-Drywall-Screws-5-lb-Box-158CDWS5/100182191' },
  { id: 'double-sided-tape', category: 'framing', name: 'Double-sided adhesive tape', unitPrice: 9.99, qty: 8, total: 79.92, description: 'Used to mount the acoustic foam panels to the OSB wall surface — peel and stick mounting, no screws needed for the foam.', link: 'https://www.amazon.com/Rolls-Double-Sponge-Mounting-Adhesive/dp/B0D92334JP?th=1' },
  { id: 'staple-gun', category: 'framing', name: 'Staple gun (Arrow T50)', unitPrice: 29.99, qty: 1, total: 29.99, description: 'Used for securing the top curtain fabric, any felt or backing material, and miscellaneous upholstery work during the build.', link: 'https://www.amazon.com/Arrow-Stapler-Upholstery-Professional-Projects/dp/B099NLPH1T' },

  // 2. Screen & Impact System
  { id: 'impact-screen', category: 'screen-impact', name: "Carl's Place impact screen", unitPrice: 911.00, qty: 3, total: 2733.00, description: 'High-definition simulator-grade impact screen, one per bay — white semi-matte fabric that displays the projected image clearly and absorbs full-speed ball impact without damage. Bungee cord tensioned at the corners and edges.', link: 'https://shop.carlofet.com/build-your-own-golf-simulator/screen' },
  { id: 'better-bumpers', category: 'screen-impact', name: 'Better Bumpers (assorted bundle)', unitPrice: null, qty: '1 set', total: 2724.00, description: "Thick black foam padding that surrounds all four edges of each screen — top, bottom, and both sides. Catches any shot that clips the edge of the screen, protects the walls from direct ball impact, and gives each bay a clean professional border around the screen. Pricing is for the full 3-bay assorted bundle.", link: 'https://onestopsimshop.com/products/better-bumpers?variant=53046480273726' },

  // 3a. Launch Monitor
  { id: 'launch-monitor', category: 'launch-monitor', name: 'Bushnell Launch Pro (used)', unitPrice: 1700.00, qty: 3, total: 5100.00, description: 'Radar-based launch monitor. Sits on the floor behind the hitting mat, tracks the ball from impact. Used units run $1,500–$1,800 in good condition vs $2,999 new. Tour-level accuracy. Requires FSX Play or compatible software.', link: 'https://www.amazon.com/Bushnell-Golf-Launch-Pro-Tour-Level/dp/B0FYRBF9HZ' },
  { id: 'launch-monitor-case', category: 'launch-monitor', name: 'Launch Pro protective case', unitPrice: 119.00, qty: 3, total: 357.00, description: 'Hard shell protective case for each Launch Pro unit — protects the monitor during storage and transport between sessions.', link: 'https://www.amazon.com/Bogeys2Birdies-Protective-Foresight-Bushnell-Simulator/dp/B0FRN6XDMM' },

  // 3b. Simulation Software
  { id: 'fsx-play-software', category: 'software', name: 'FSX Play software subscription', unitPrice: 500.00, qty: '3 bays / yr', total: 1500.00, description: 'Golf simulation software that runs on each PC and connects to the Launch Pro. Includes 25 courses free, additional courses $150–500 each. Annual subscription per bay — recurring every year, not one-time.', link: null },

  // 3c. Computers
  { id: 'pc-tower', category: 'computers', name: 'CyberPowerPC Gamer Xtreme VR tower', unitPrice: 1400.00, qty: 3, total: 4200.00, description: 'Intel i7-14700KF + RTX 4070 Super 12GB + 32GB DDR5 RAM + 2TB NVMe SSD. Mouse and keyboard included. Runs GSPro or FSX Play at 4K with no lag.', link: null },
  { id: 'pc-monitor', category: 'computers', name: 'Acer KA242Y 24" monitor', unitPrice: 81.99, qty: 3, total: 245.97, description: 'Side station monitor in each bay — displays the GSPro/FSX Play interface, shot data, scorecard, and course flyover while the projector shows the full-screen course view on the impact screen.', link: 'https://www.amazon.com/KA242Y-Zero-Frame-Adaptive-Sync-FreeSync-Compatible/dp/B0DYQX28HR' },

  // 3d. Projection
  { id: 'projector', category: 'projection', name: 'BenQ TK710STi 4K short-throw projector', unitPrice: 1899.00, qty: 3, total: 5697.00, description: '4K UHD short-throw projector with built-in Chromecast. Short-throw means it can be mounted closer to the screen without losing image size — important in a 15ft-wide bay. Ceiling-mounted.', link: 'https://www.amazon.com/BenQ-TK710STi-Projector-Response-Chromecast/dp/B0D486MJN9' },
  { id: 'projector-mount', category: 'projection', name: 'PCMD projector ceiling mount (telescoping)', unitPrice: 84.98, qty: 3, total: 254.94, description: 'Heavy-duty adjustable ceiling mount bracket for each projector. Telescoping arm allows precise positioning and angle adjustment after installation.', link: 'https://www.amazon.com/PCMD-LLC-Compatible-Telescoping-13-20-Inch/dp/B0DJBMZR9Z' },

  // 3e. Cables & Accessories
  { id: 'usb-extension', category: 'cables', name: 'USB extension cord (15ft)', unitPrice: 7.99, qty: 3, total: 23.97, description: 'Connects the Bushnell Launch Pro (USB) to the PC tower. 15ft gives enough run to position the monitor at the hitting position while the PC sits at the side wall.', link: 'https://www.amazon.com/Extension-Gold-Plated-Connectors-Compatible-Controller/dp/B0FM8CYZ9Z' },
  { id: 'hdmi-cord', category: 'cables', name: 'HDMI cord', unitPrice: 14.99, qty: 3, total: 44.97, description: 'Connects the PC to the projector for the main course display output.', link: 'https://www.amazon.com/BlueRigger-Rugged-High-Speed-Cable/dp/B003XM73P2?th=1' },
  { id: 'power-strip', category: 'cables', name: 'Power strip / surge protector', unitPrice: 23.99, qty: 3, total: 71.97, description: 'One per bay — powers the PC tower, monitor, and projector from a single outlet. Surge protection prevents equipment damage from power spikes.', link: 'https://www.amazon.com/Protector-Extension-Outlets-Braided-Essentials/dp/B0CHMG5XHM' },
  { id: 'cable-raceway', category: 'cables', name: 'D-Line cable raceways (black)', unitPrice: 24.64, qty: 1, total: 24.64, description: 'Self-adhesive black cable management raceways that run along the walls to conceal all cables cleanly. One kit covers all three bays.', link: 'https://www.amazon.com/D-Line-Self-Adhesive-Raceway-Electrical-Management/dp/B09KYCPZ49' },

  // 4. Flooring
  { id: 'rubber-flooring', category: 'flooring', name: 'Rubber gym flooring roll (12ft)', unitPrice: 564.30, qty: 1, total: 564.30, description: 'Charcoal rubber flooring for the 8ft common/lounge area at the front of the facility. Durable, non-slip, easy to sweep and mop.', link: 'https://www.flooringinc.com/shop/rubber-gym-rolls-14000.html' },
  { id: 'artificial-turf', category: 'flooring', name: 'Artificial turf (810 sq ft roll)', unitPrice: 1392.20, qty: 1, total: 1392.20, description: 'Short-pile artificial turf covering the full floor area of all three simulator bays. Dark green, realistic look and feel.', link: 'https://www.flooringinc.com/shop/budget-short-turf-rolls-13955.html' },
  { id: 'hitting-mats', category: 'flooring', name: 'Real Feel Golf hitting mats', unitPrice: 599.00, qty: 3, total: 1797.00, description: 'Premium 5×4ft hitting mats, one centered in each bay. Realistic fairway turf surface that closely mimics the feel of hitting off real grass, slightly elevated on a rubber border.', link: 'https://www.amazon.com/Real-Feel-Golf-Mats-Same/dp/B09CJ6CMDB' },

  // 5. Furniture & Sim Stations
  { id: 'folding-chairs', category: 'furniture', name: 'Folding chairs — 4-pack', unitPrice: 80.00, qty: 3, total: 240.00, description: '12 chairs total for the common lounge area — players waiting their turn, groups watching, anyone not actively hitting sits here.', link: 'https://www.amazon.com/Nazhura-Folding-Chairs-Cushion-Outdoor/dp/B0C8ZSV873' },
  { id: 'side-table-lumber', category: 'furniture', name: '2×4 lumber for side tables', unitPrice: 5.42, qty: 13, total: 70.46, description: 'DIY framing to build a simple wall-mounted shelf/side table in each bay — holds the PC tower, side monitor, and accessories.', link: 'https://www.homedepot.com/p/2-in-x-4-in-x-10-ft-2-Premium-Grade-SPF-Dimensional-Lumber-6091/314732316' },

  // 6. Lighting
  { id: 'led-strip-lights', category: 'lighting', name: 'LED strip lights (color changing)', unitPrice: 9.99, qty: 1, total: 9.99, description: 'Flexible LED strip lights for accent lighting — runs along the base of bay walls or ceiling perimeter of the lounge area. Color-changing.', link: 'https://www.amazon.com/Changing-Control-Lighting-Flexible-Decoration/dp/B09V366BDY' },
  { id: 'spotlights', category: 'lighting', name: 'Spotlights — hitting zone (3-pack equiv.)', unitPrice: 40.00, qty: 3, total: 120.00, description: 'Directional spotlights mounted above each hitting mat aimed straight down — creates a tight pool of warm light on the mat. The signature lighting effect inside each bay.', link: 'https://www.amazon.com/gp/product/B07Y4R519D' },
  { id: 'track-lighting', category: 'lighting', name: 'General track lighting (3-light fixture)', unitPrice: 41.50, qty: 3, total: 124.50, description: 'Amazon Basics 3-light track lighting fixture — provides general overhead illumination for the lounge area.', link: 'https://www.amazon.com/Amazon-Basics-3-Light-Track-Lighting/dp/B0DQ8X538Z' },
];

export function getItem(id) {
  return COST_ITEMS.find((item) => item.id === id);
}

export function categoryTotal(categoryId) {
  return COST_ITEMS.filter((i) => i.category === categoryId).reduce((sum, i) => sum + i.total, 0);
}

export const GRAND_TOTAL = COST_ITEMS.reduce((sum, i) => sum + i.total, 0);
