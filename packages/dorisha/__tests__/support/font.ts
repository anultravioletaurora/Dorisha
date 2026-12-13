/** Builds the smallest sfnt `readFontMetrics` can read: head, hhea and optionally OS/2. */
export function buildFont(options: {
	unitsPerEm: number
	hhea: [ascender: number, descender: number, lineGap: number]
	typo?: [ascender: number, descender: number, lineGap: number]
	useTypoMetrics?: boolean
	collection?: boolean
}): Uint8Array {
	const tables: [string, DataView][] = []

	const head = new DataView(new ArrayBuffer(54))
	head.setUint16(18, options.unitsPerEm)
	tables.push(['head', head])

	const hhea = new DataView(new ArrayBuffer(36))
	hhea.setInt16(4, options.hhea[0])
	hhea.setInt16(6, options.hhea[1])
	hhea.setInt16(8, options.hhea[2])
	tables.push(['hhea', hhea])

	if (options.typo) {
		const os2 = new DataView(new ArrayBuffer(96))
		os2.setUint16(62, options.useTypoMetrics ? 1 << 7 : 0)
		os2.setInt16(68, options.typo[0])
		os2.setInt16(70, options.typo[1])
		os2.setInt16(72, options.typo[2])
		tables.push(['OS/2', os2])
	}

	const prefix = options.collection ? 16 : 0
	const directory = 12 + tables.length * 16
	const size = prefix + directory + tables.reduce((sum, [, t]) => sum + t.byteLength, 0)
	const bytes = new Uint8Array(size)
	const view = new DataView(bytes.buffer)

	if (options.collection) {
		view.setUint32(0, 0x74746366)
		view.setUint32(12, prefix)
	}
	view.setUint32(prefix, 0x4f54544f)
	view.setUint16(prefix + 4, tables.length)

	let offset = prefix + directory
	tables.forEach(([tag, table], i) => {
		const record = prefix + 12 + i * 16
		for (let c = 0; c < 4; c++) view.setUint8(record + c, tag.charCodeAt(c))
		view.setUint32(record + 8, offset)
		view.setUint32(record + 12, table.byteLength)
		bytes.set(new Uint8Array(table.buffer), offset)
		offset += table.byteLength
	})
	return bytes
}
