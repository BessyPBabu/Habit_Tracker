// Clean minimal SVG line icons — no emoji, no external deps
// Usage: <Icon name="run" size={20} color="#16a34a" />

const paths = {
  wakeup:    'M12 3v1m0 16v1M4.22 4.22l.7.7m12.16 12.16.7.7M3 12h1m16 0h1M4.92 19.08l.7-.7M18.36 5.64l.7-.7M12 7a5 5 0 100 10A5 5 0 0012 7z',
  run:       'M13 4a1 1 0 100-2 1 1 0 000 2zm-2 3l-3 9m3-9l2 4-3 3m-2 2l1-3m5-4l2 3-4 2',
  food:      'M12 2C8 2 5 6 5 10v1h14v-1c0-4-3-8-7-8zM5 13h14M8 13v6m8-6v6M6 19h12',
  code:      'M8 9l-3 3 3 3M16 9l3 3-3 3M12 5l-2 14',
  meditate:  'M12 3a3 3 0 100 6 3 3 0 000-6zM5 21c0-4 3-7 7-7s7 3 7 7M3 15s2-1 4 0M17 15s2-1 4 0',
  bible:     'M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5v-15A2.5 2.5 0 016.5 2H20v20H6.5A2.5 2.5 0 014 19.5z',
  write:     'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  target:    'M22 12h-4M6 12H2M12 6V2M12 22v-4m7-10a7 7 0 11-14 0 7 7 0 0114 0zm-7 0a3 3 0 110 0z',
  lift:      'M6 4v16M18 4v16M6 12h12M3 4h6M15 4h6M3 20h6M15 20h6',
  walk:      'M13 4a1 1 0 100-2 1 1 0 000 2zm-1 3v5l3 3M8 20l3-4m2 4l-1-4M6 9l2 1',
  salad:     'M2 22l10-10M12.5 6.5a4.95 4.95 0 017 7M15 4a7 7 0 000 14M3 3l18 18',
  water:     'M12 2.69l5.66 5.66a8 8 0 11-11.31 0z',
  book:      'M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5v-15A2.5 2.5 0 016.5 2H20v20H6.5A2.5 2.5 0 014 19.5zM8 7h8M8 11h6',
  art:       'M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.586 7.586M11 11a2 2 0 100-4 2 2 0 000 4z',
  music:     'M9 18V5l12-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zm12-2a3 3 0 11-6 0 3 3 0 016 0z',
  leaf:      'M17 8C8 10 5.9 16.17 3.82 19.34a2 2 0 002.66 2.9C12 19 15 12 15 12c0 0-1 5 3 9',
  brain:     'M9.5 2A2.5 2.5 0 017 4.5v0A2.5 2.5 0 014.5 7v0A2.5 2.5 0 002 9.5v5A2.5 2.5 0 004.5 17v0A2.5 2.5 0 007 19.5v0A2.5 2.5 0 009.5 22h5a2.5 2.5 0 002.5-2.5v0a2.5 2.5 0 002.5-2.5v0a2.5 2.5 0 002.5-2.5v-5A2.5 2.5 0 0019.5 7v0A2.5 2.5 0 0017 4.5v0A2.5 2.5 0 0014.5 2h-5zM12 7v10M7 12h10',
  bolt:      'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  fire:      'M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 01-7 7 7 7 0 01-7-7c0-1.53.4-2.973 1.1-4.225',
  moon:      'M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z',
  home:      'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10',
  check:     'M20 6L9 17l-5-5',
  settings:  'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z',
  focus:     'M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3zM13 13l6 6',
  // UI glyphs
  list:      'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  plus:      'M12 5v14M5 12h14',
  close:     'M18 6L6 18M6 6l12 12',
  back:      'M15 18l-6-6 6-6',
  chevron:   'M9 18l6-6-6-6',
  up:        'M18 15l-6-6-6 6',
  down:      'M6 9l6 6 6-6',
  trash:     'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  edit:      'M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z',
  user:      'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  cloud:     'M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z',
  sun:       'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  calendar:  'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  bell:      'M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0',
  download:  'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload:    'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
  clock:     'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
}

export const ICON_OPTIONS = [
  { key: 'wakeup',   label: 'Sunrise'   },
  { key: 'run',      label: 'Run'       },
  { key: 'food',     label: 'Food'      },
  { key: 'code',     label: 'Code'      },
  { key: 'meditate', label: 'Meditate'  },
  { key: 'bible',    label: 'Read'      },
  { key: 'write',    label: 'Write'     },
  { key: 'target',   label: 'Target'    },
  { key: 'lift',     label: 'Lift'      },
  { key: 'walk',     label: 'Walk'      },
  { key: 'salad',    label: 'Diet'      },
  { key: 'water',    label: 'Water'     },
  { key: 'book',     label: 'Book'      },
  { key: 'art',      label: 'Art'       },
  { key: 'music',    label: 'Music'     },
  { key: 'leaf',     label: 'Nature'    },
  { key: 'brain',    label: 'Think'     },
  { key: 'bolt',     label: 'Energy'    },
  { key: 'fire',     label: 'Fire'      },
  { key: 'moon',     label: 'Sleep'     },
]

export function Icon({ name, size = 20, color = 'currentColor', strokeWidth = 1.6 }) {
  const d = paths[name] || paths.target
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

// Map old emoji keys to icon keys for default habits
export const EMOJI_TO_ICON = {
  '🌅': 'wakeup', '🏃': 'run', '🍳': 'food',
  '💻': 'code',   '🧘': 'meditate', '📖': 'bible',
  '📝': 'write',  '🎯': 'target',   '💪': 'lift',
  '🚶': 'walk',   '🥗': 'salad',    '💧': 'water',
  '📚': 'book',   '🎨': 'art',      '🎵': 'music',
  '🌿': 'leaf',   '🧠': 'brain',    '⚡': 'bolt',
  '🔥': 'fire',   '🌙': 'moon',
}

export default Icon

export const iconOf = (habit) => EMOJI_TO_ICON[habit?.icon] || habit?.icon || 'target'
