import { describe, expect, it } from 'bun:test'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildFont } from './support/font'

describe('the Bun plugin', () => {
	it('imports *.otf?dorisha-metrics as the metrics object', async () => {
		const dir = mkdtempSync(join(tmpdir(), 'dorisha-'))
		writeFileSync(join(dir, 'Test.otf'), buildFont({ unitsPerEm: 1000, hhea: [950, -250, 0] }))
		writeFileSync(join(dir, 'entry.ts'), "export { default } from './Test.otf?dorisha-metrics'\n")
		const { default: metrics } = await import(join(dir, 'entry.ts'))
		expect(metrics).toEqual({ unitsPerEm: 1000, ascent: 0.95, descent: 0.25, lineGap: 0, lineHeight: 1.2 })
	})
})
