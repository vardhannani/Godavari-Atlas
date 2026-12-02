/**
 * The atlas palette — the single source of truth for colour.
 *
 * Before this file existed there were 86 hex literals scattered across `src/`,
 * including THREE different reds for the CPCB "Red" class (#FF626B, #EF4444 and
 * #C2352B). The one thing this application exists to communicate changed colour
 * depending on which component you were looking at.
 *
 * Rules:
 *   1. No component declares a hex literal. Import from here, or use the
 *      matching CSS custom property.
 *   2. `CATEGORY` is the CPCB register. It is the ONLY saturated colour family
 *      in the interface. Chrome stays achromatic so that the only strong colour
 *      on screen is data — see `SURFACE` and `INK`.
 *   3. `MAP` is a separate semantic family: cartographic layers, not pollution
 *      class. Never reuse a CATEGORY colour for a map layer, or the legend
 *      starts lying.
 *
 * `tailwind.config.js` imports this file, so the `cat-*`, `sheet-*`, `ink-*`,
 * `plate-*` and `accent-*` utilities are generated from these values.
 *
 * The `:root` block in `src/index.css` mirrors these as CSS custom properties
 * for stylesheet consumers. IF YOU CHANGE A VALUE HERE, CHANGE IT THERE TOO —
 * that block names this file and lists the properties it mirrors.
 */

/** CPCB register classes. Tuned for legibility on the dark sheet. */
export const CATEGORY = {
    Red:    '#FF626B',
    Orange: '#FFAE57',
    Green:  '#35D39A',
    Blue:   '#55A6FF',
    White:  '#B7C6D8',
};

/**
 * One amber step that sits between Orange and Green on the priority ramp.
 * It is not a CPCB class, so it lives outside CATEGORY.
 */
export const AMBER = '#F3D36A';

/**
 * CPCB stretch priority, I (most severe) to V. Runs hot to cool so that
 * severity reads from the ramp position alone, not just the hue — which is
 * what makes it survive a greyscale print.
 */
export const PRIORITY_RAMP = [CATEGORY.Red, CATEGORY.Orange, AMBER, CATEGORY.Green, CATEGORY.Blue];

/**
 * Severity of a monitored zone. Ordered, and deliberately only four steps:
 * the source data distinguishes CRITICAL / HIGH / MEDIUM and nothing finer.
 */
export const SEVERITY = {
    critical: '#E0404B',
    high:     CATEGORY.Red,
    medium:   CATEGORY.Orange,
    low:      CATEGORY.Green,
};

/**
 * Categorical ramp for constituent flows — Cr(VI), BOD, heavy metals, fly ash
 * and so on. These identify *which* pollutant, not how bad it is, so the ramp
 * is categorical rather than ordered: adjacent entries are maximally distinct
 * in hue, and all of them hold up against the dark plate.
 *
 * Severity belongs to SEVERITY; never encode it here.
 */
export const FLOW_RAMP = [
    '#FF626B',  // 0  red
    '#FFAE57',  // 1  orange
    '#F3D36A',  // 2  amber
    '#35D39A',  // 3  green
    '#27C7E8',  // 4  cyan
    '#55A6FF',  // 5  blue
    '#B98CFF',  // 6  violet
    '#FF8FD0',  // 7  pink
];

/** Shown where a record carries no usable class. Deliberately achromatic. */
export const CATEGORY_UNKNOWN = '#7A8899';

/** Order used by every legend, chart and breakdown, so they always agree. */
export const CATEGORY_ORDER = ['Red', 'Orange', 'Green', 'Blue', 'White'];

/**
 * Resolve a record's class to a colour. Accepts the loose casing and the
 * `cat` / `category` field drift present in the source data.
 */
export function categoryColor(record) {
    if (!record) return CATEGORY_UNKNOWN;
    const raw = typeof record === 'string' ? record : (record.cat || record.category || '');
    const key = String(raw).trim().toLowerCase();
    if (key.includes('red'))    return CATEGORY.Red;
    if (key.includes('orange')) return CATEGORY.Orange;
    if (key.includes('green'))  return CATEGORY.Green;
    if (key.includes('blue'))   return CATEGORY.Blue;
    if (key.includes('white'))  return CATEGORY.White;
    return CATEGORY_UNKNOWN;
}

/** Dashboard surfaces. */
export const SURFACE = {
    sheet:  '#071426',
    sunk:   '#0A1B32',
    rise:   '#102541',
    rule:   '#1A3151',
    rule2:  '#284365',
};

/** Text. */
export const INK = {
    DEFAULT: '#F3F7FF',
    body:    '#C7D5E8',
    muted:   '#91A8C5',
    faint:   '#6C84A3',
};

/** The dark instrument inset into the sheet — the map and its popups. */
export const PLATE = {
    DEFAULT: '#06101F',
    rise:    '#0B1B31',
    rule:    '#1C3556',
    ink:     '#EAF3FF',
    muted:   '#91A8C5',
};

/** Interface accent. Chrome only — never used to encode data. */
export const ACCENT = {
    DEFAULT: '#1677FF',
    hover:   '#3C91FF',
    tint:    '#102D54',
    water:   '#27C7E8',
};

/**
 * Cartographic layers. A separate family from CATEGORY on purpose: these
 * describe what a feature *is*, not how polluting it is.
 */
export const MAP = {
    riverMain:     '#1A7FD4',
    riverMajor:    '#4A9CC8',
    riverMinor:    '#6BB5D8',
    subbasinLine:  '#3A6090',
    subbasinFill:  '#1A3060',
    // Districts are drawn in red so administrative boundaries never read as
    // part of the water network. This is deliberately a warmer, duller red than
    // CATEGORY.Red, which encodes pollution class — a boundary line must not
    // look like a Red-category reading.
    districtLine:  '#D4564A',
    districtHover: '#FF7A6E',
    // The fine stream network. Lighter than riverMinor so 2,557 hairlines stay
    // legible against the dark basemap without competing with the main stem.
    stream:        '#7FC9E8',
    dam:           '#3498DB',
    stp:           '#2ECC71',
    ghat:          '#D4A843',
    monitor:       '#C9A227',
};

/** Weights paired with the river hierarchy, kept beside the colours. */
export const RIVER_WEIGHT = { 1: 3.5, 2: 2, 3: 1 };

export default {
    CATEGORY, CATEGORY_UNKNOWN, CATEGORY_ORDER, AMBER, PRIORITY_RAMP, SEVERITY,
    FLOW_RAMP, SURFACE, INK, PLATE, ACCENT, MAP,
};
