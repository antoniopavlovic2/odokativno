const FRAMES = {
  // CLASSIC COLLECTION — COMMON
  graphite: ['#52525b', 'none'],
  chalk: ['#f5f5f4', '0 0 0 1px #a8a29e'],
  yellow_edge: ['#facc15', 'none'],

  // UNCOMMON
  mint: [
    'linear-gradient(135deg, #d1fae5, #34d399)',
    'none',
  ],
  coral: [
    'linear-gradient(135deg, #fda4af, #f97316)',
    'none',
  ],
  ocean: [
    'linear-gradient(135deg, #7dd3fc, #0369a1)',
    'none',
  ],

  // RARE
  emerald: [
    'linear-gradient(135deg, #a7f3d0, #047857, #34d399)',
    '0 0 6px #10b98150',
  ],
  silver: [
    'linear-gradient(135deg, #64748b, #f8fafc, #94a3b8, #e2e8f0)',
    '0 0 4px #94a3b880',
  ],
  ruby: [
    'linear-gradient(135deg, #fda4af, #9f1239, #fb7185)',
    '0 0 7px #e11d4860',
  ],

  // EPIC
  ice_crystal: [
    'conic-gradient(#ecfeff, #38bdf8, #cffafe, #0284c7, #ecfeff)',
    '0 0 9px #67e8f980',
  ],
  obsidian: [
    'linear-gradient(135deg, #71717a, #09090b, #52525b, #18181b)',
    '0 0 6px #18181b70',
  ],
  amethyst: [
    'conic-gradient(#e9d5ff, #7e22ce, #c084fc, #581c87, #e9d5ff)',
    '0 0 10px #a855f780',
  ],

  // LEGENDARY
  royal_gold: [
    'conic-gradient(#fef08a, #a16207, #facc15, #fef9c3, #ca8a04, #fef08a)',
    '0 0 10px #facc1570',
    'spin',
  ],
  diamond: [
    'conic-gradient(#ffffff, #67e8f9, #f0fdfa, #818cf8, #ffffff)',
    '0 0 12px #67e8f990',
    'spin',
  ],
  platinum: [
    'conic-gradient(#f8fafc, #64748b, #e2e8f0, #ffffff, #94a3b8, #f8fafc)',
    '0 0 10px #cbd5e180',
    'spin',
  ],

  // MYTHIC
  celestial_crown: [
    'conic-gradient(#fef3c7, #a855f7, #facc15, #fdf4ff, #c084fc, #fef3c7)',
    '0 0 8px #facc1590, 0 0 16px #a855f770',
    'spin',
  ],
  ancient_gold: [
    'repeating-conic-gradient(#78350f 0deg 12deg, #facc15 12deg 30deg, #fef08a 30deg 40deg)',
    '0 0 12px #ca8a0480',
    'spin',
  ],
  prism: [
    'conic-gradient(#fb7185, #facc15, #4ade80, #22d3ee, #818cf8, #e879f9, #fb7185)',
    '0 0 8px #22d3ee80, 0 0 14px #e879f980',
    'spin',
  ],

  // SPECIAL EFFECTS — COMMON
  dotted: [
    'repeating-conic-gradient(#a1a1aa 0deg 6deg, transparent 6deg 15deg)',
    'none',
  ],
  dashed: [
    'repeating-conic-gradient(#facc15 0deg 18deg, transparent 18deg 28deg)',
    'none',
  ],
  pixel_edge: [
    'repeating-conic-gradient(#a3e635 0deg 15deg, #3f6212 15deg 30deg)',
    'none',
  ],

  // UNCOMMON
  soft_glow: [
    '#86efac',
    '0 0 8px #4ade8060',
  ],
  pulse: [
    '#fb7185',
    '0 0 9px #fb718580',
    'pulse',
  ],
  scanline: [
    'repeating-linear-gradient(0deg, #22d3ee 0px 3px, #155e75 3px 6px)',
    '0 0 6px #22d3ee60',
  ],

  // RARE
  blue_neon: [
    '#60a5fa',
    '0 0 5px #3b82f6, 0 0 12px #2563eb80',
    'pulse',
  ],
  red_neon: [
    '#f87171',
    '0 0 5px #ef4444, 0 0 12px #dc262680',
    'pulse',
  ],
  green_neon: [
    '#4ade80',
    '0 0 5px #22c55e, 0 0 12px #16a34a80',
    'pulse',
  ],

  // EPIC
  purple_aura: [
    'linear-gradient(135deg, #e9d5ff, #9333ea)',
    '0 0 8px #a855f7, 0 0 16px #a855f760',
    'pulse',
  ],
  electricity: [
    'conic-gradient(#ffffff, #2563eb, #fef08a, #1d4ed8, #ffffff)',
    '0 0 12px #60a5fa90',
    'spin',
  ],
  frost: [
    'conic-gradient(#ffffff, #22d3ee, #e0f2fe, #0891b2, #ffffff)',
    '0 0 12px #67e8f980',
    'pulse',
  ],

  // LEGENDARY
  flame: [
    'conic-gradient(#fef08a, #f97316, #dc2626, #facc15, #fef08a)',
    '0 0 8px #f97316, 0 0 16px #ef444480',
    'spin',
  ],
  solar: [
    'conic-gradient(#fff7ed, #facc15, #f97316, #fde68a, #fff7ed)',
    '0 0 9px #facc15, 0 0 18px #f9731680',
    'pulse',
  ],
  lightning: [
    'conic-gradient(#ffffff, #6366f1, #e0e7ff, #4338ca, #ffffff)',
    '0 0 8px #818cf8, 0 0 16px #6366f180',
    'spin',
  ],

  // MYTHIC
  infinity: [
    'conic-gradient(#fb7185, #a855f7, #60a5fa, #facc15, #fb7185)',
    '0 0 10px #a855f790, 0 0 18px #60a5fa70',
    'spin',
  ],
  supernova: [
    'conic-gradient(#fef3c7, #f97316, #db2777, #7c3aed, #fef3c7)',
    '0 0 10px #f9731690, 0 0 18px #db277780',
    'spin',
  ],
  glitch: [
    'repeating-conic-gradient(#22d3ee 0deg 25deg, #181818 25deg 35deg, #f43f5e 35deg 55deg, #181818 55deg 65deg)',
    '3px 0 8px #f43f5e80, -3px 0 8px #22d3ee80',
    'glitch',
  ],
}

// =========================================
// COSMETIC TITLES
// =========================================

const TITLES = {
  // COMMON
  amateur: ['#e4e4e7', '#3f3f46', '#a1a1aa'],
  no_idea: ['#f5f5f4', '#57534e', '#a8a29e'],
  accidental_genius: ['#fef3c7', '#854d0e', '#facc15'],

  // UNCOMMON
  guesser: ['#dcfce7', '#166534', '#22c55e'],
  approx_expert: ['#d1fae5', '#065f46', '#10b981'],
  feeling: ['#ccfbf1', '#115e59', '#14b8a6'],

  // RARE
  encyclopedia: ['#dbeafe', '#1e40af', '#3b82f6'],
  mr_number: ['#e0f2fe', '#075985', '#0ea5e9'],
  internet_scholar: ['#e0e7ff', '#3730a3', '#6366f1'],

  // EPIC
  minister: ['#f3e8ff', '#6b21a8', '#a855f7'],
  doctor: ['#ede9fe', '#5b21b6', '#8b5cf6'],
  mastermind: [
    '#581c87', '#faf5ff', '#d8b4fe',
    '0 0 6px #a855f750',
  ],

  // LEGENDARY
  professor: [
    'linear-gradient(135deg, #fef9c3, #fde68a)',
    '#713f12', '#ca8a04',
  ],
  brain: [
    'linear-gradient(135deg, #fef3c7, #fbbf24)',
    '#78350f', '#a16207',
  ],
  grandmaster: [
    'linear-gradient(135deg, #181818, #42320c)',
    '#fef08a', '#facc15',
    '0 0 7px #facc1550',
  ],

  // MYTHIC
  calculator: [
    'linear-gradient(135deg, #164e63, #1e1b4b)',
    '#cffafe', '#22d3ee',
    '0 0 8px #22d3ee60',
  ],
  almighty: [
    'linear-gradient(135deg, #701a75, #4c1d95)',
    '#fdf4ff', '#e879f9',
    '0 0 8px #d946ef70',
  ],
  omniscient: [
    'linear-gradient(135deg, #831843, #4c1d95, #1e3a8a)',
    '#ffffff', '#facc15',
    '0 0 9px #a855f770',
  ],
}

// =========================================
// STYLE LOOKUP
// =========================================

function normalizeKey(value, type) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/-/g, '_')
    .replace(new RegExp('^' + type + '_'), '')
    .replace(/^(classic|effects)_/, '')
}

function findDesign(item, type, designs) {
  if (!item) return null

  const keys = [
    normalizeKey(item.code, type),
    normalizeKey(item.styleKey, type),
  ]

  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(designs, key)) {
      return designs[key]
    }
  }

  return null
}

// =========================================
// PUBLIC HELPERS
// =========================================

export function getFrameDesign(item) {
  const design = findDesign(item, 'frame', FRAMES)

  if (!design) return null

  return {
    background: design[0],
    boxShadow: design[1] || 'none',
    motion: design[2] || 'none',
  }
}

export function getTitleDesign(item) {
  const design = findDesign(item, 'title', TITLES)

  if (!design) return null

  return {
    background: design[0],
    color: design[1],
    '--title-accent': design[2],
    boxShadow: design[3] || 'none',
  }
}