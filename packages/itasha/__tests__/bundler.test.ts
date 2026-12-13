import { describe, expect, it } from 'bun:test'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import itashaBundlerPlugin from '../src/bundler'
import { buildFont } from './support/font'

const plugin = itashaBundlerPlugin()
const dir = mkdtempSync(join(tmpdir(), 'itasha-bundler-'))
const fontPath = join(dir, 'Test.otf')
writeFileSync(fontPath, buildFont({ unitsPerEm: 1000, hhea: [950, -250, 0] }))

const resolveContext = (resolved: { id: string } | null = null) => ({
	resolve: async () => resolved,
})

const resolveId = (source: string, importer?: string, resolved?: { id: string } | null) =>
	plugin.resolveId.handler.call(resolveContext(resolved), source, importer)

describe('the bundler plugin', () => {
	it('only handles ?itasha-metrics imports', () => {
		expect(plugin.name).toBe('itasha')
		expect(plugin.resolveId.filter.id.test('./Font.otf?itasha-metrics')).toBe(true)
		expect(plugin.resolveId.filter.id.test('./Font.otf')).toBe(false)
		expect(plugin.load.filter.id.test('\0itasha-metrics:/a.otf')).toBe(true)
		expect(plugin.load.filter.id.test('/a.otf')).toBe(false)
	})

	it('resolves relative imports next to the importer, as a virtual module', async () => {
		expect(await resolveId('./Test.otf?itasha-metrics', join(dir, 'itasha.ts'))).toBe(
			`\0itasha-metrics:${fontPath}`,
		)
	})

	it('keeps absolute paths', async () => {
		expect(await resolveId(`${fontPath}?itasha-metrics`)).toBe(`\0itasha-metrics:${fontPath}`)
	})

	it('resolves package paths through the bundler', async () => {
		expect(await resolveId('fonts/Test.otf?itasha-metrics', '/app/src/a.ts', { id: fontPath })).toBe(
			`\0itasha-metrics:${fontPath}`,
		)
		expect(await resolveId('missing/Test.otf?itasha-metrics', '/app/src/a.ts', null)).toBeNull()
	})

	it('loads the font as its metrics, and watches the font file', () => {
		const watched: string[] = []
		const result = plugin.load.handler.call(
			{ addWatchFile: (id: string) => watched.push(id) },
			`\0itasha-metrics:${fontPath}`,
		)
		expect(result.moduleType).toBe('js')
		expect(result.code).toBe(
			'export default {"unitsPerEm":1000,"ascent":0.95,"descent":0.25,"lineGap":0,"lineHeight":1.2}',
		)
		expect(watched).toEqual([fontPath])
	})

	it('fails the build on a file that is not a font', () => {
		const bogus = join(dir, 'bogus.otf')
		writeFileSync(bogus, new Uint8Array(64))
		expect(() => plugin.load.handler.call({}, `\0itasha-metrics:${bogus}`)).toThrow('Not a TrueType or OpenType font')
	})
})
