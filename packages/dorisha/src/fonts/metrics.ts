/**
 * A font's vertical metrics as fractions of its em, so they scale with any font size.
 *
 * `lineHeight` is `ascent + descent + lineGap`: the line the platform lays one line of text in.
 */
export interface FontMetrics {
	/** Font units per em, from the `head` table. */
	unitsPerEm: number
	/** How far glyphs reach above the baseline. */
	ascent: number
	/** How far glyphs reach below the baseline, as a positive number. */
	descent: number
	/** Extra space the font asks for between lines. */
	lineGap: number
	/** The height of one line: `ascent + descent + lineGap`. */
	lineHeight: number
}

/** The metrics Dorisha assumes when a family declares none: Figtree's, 0.95 em above the baseline in a 1.2 em line. */
export const DEFAULT_FONT_METRICS: FontMetrics = {
	unitsPerEm: 1000,
	ascent: 0.95,
	descent: 0.25,
	lineGap: 0,
	lineHeight: 1.2,
}

const USE_TYPO_METRICS = 1 << 7

function tableOffsets(view: DataView): Map<string, number> {
	const tag = view.getUint32(0)
	// 'ttcf': a collection. Its first font is the one platforms load from a single-font asset.
	const base = tag === 0x74746366 ? view.getUint32(12) : 0
	const count = view.getUint16(base + 4)
	const tables = new Map<string, number>()
	for (let i = 0; i < count; i++) {
		const record = base + 12 + i * 16
		const name = String.fromCharCode(
			view.getUint8(record),
			view.getUint8(record + 1),
			view.getUint8(record + 2),
			view.getUint8(record + 3),
		)
		tables.set(name, view.getUint32(record + 8))
	}
	return tables
}

/**
 * Reads a TrueType or OpenType font's vertical metrics from its `head`, `hhea` and `OS/2` tables.
 *
 * Apple's CoreText and Android's Minikin lay text out from `hhea`. When a font sets `USE_TYPO_METRICS`, or leaves
 * `hhea` empty, the `OS/2` typographic metrics are used instead.
 *
 * @param bytes The font file. For a collection (`.ttc`), its first font is read.
 * @throws When the bytes aren't a TrueType or OpenType font.
 */
export function readFontMetrics(bytes: Uint8Array): FontMetrics {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
	const tables = tableOffsets(view)

	const head = tables.get('head')
	const hhea = tables.get('hhea')
	if (head === undefined || hhea === undefined) {
		throw new Error('Not a TrueType or OpenType font: the head or hhea table is missing.')
	}

	const unitsPerEm = view.getUint16(head + 18)
	let ascent = view.getInt16(hhea + 4)
	let descent = -view.getInt16(hhea + 6)
	let lineGap = view.getInt16(hhea + 8)

	const os2 = tables.get('OS/2')
	if (os2 !== undefined) {
		const useTypo = (view.getUint16(os2 + 62) & USE_TYPO_METRICS) !== 0
		if (useTypo || (ascent === 0 && descent === 0)) {
			ascent = view.getInt16(os2 + 68)
			descent = -view.getInt16(os2 + 70)
			lineGap = view.getInt16(os2 + 72)
		}
	}

	const em = (units: number) => units / unitsPerEm
	return {
		unitsPerEm,
		ascent: em(ascent),
		descent: em(descent),
		lineGap: em(lineGap),
		lineHeight: em(ascent + descent + lineGap),
	}
}
