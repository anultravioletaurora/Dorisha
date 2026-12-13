import { readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { readFontMetrics } from '../fonts/metrics'

const QUERY = '?targa-metrics'
const PREFIX = '\0targa-metrics:'

type ResolveContext = {
	resolve(source: string, importer?: string): Promise<{ id: string } | null>
}

type LoadContext = { addWatchFile?(id: string): void }

/**
 * Targa's plugin for NitroUI's bundler. List it in app.json, next to Unistyles':
 *
 * ```json
 * { "bundler": { "plugins": ["unistyles/bundler", "targa/bundler"] } }
 * ```
 *
 * It reads a font's metrics when you build: `import metrics from './Figtree-Regular.otf?targa-metrics'`
 * gives `{ unitsPerEm, ascent, descent, lineGap, lineHeight }`, and nothing of the font file.
 */
export default function targaBundlerPlugin(_context?: unknown) {
	return {
		name: 'targa',
		resolveId: {
			filter: { id: /\?targa-metrics$/ },
			async handler(this: ResolveContext, source: string, importer?: string) {
				const path = source.slice(0, -QUERY.length)
				if (isAbsolute(path)) return PREFIX + path
				if (path.startsWith('.')) {
					return PREFIX + resolve(importer === undefined ? process.cwd() : dirname(importer), path)
				}
				const resolved = await this.resolve(path, importer)
				return resolved === null ? null : PREFIX + resolved.id
			},
		},
		load: {
			filter: { id: /^\0targa-metrics:/ },
			handler(this: LoadContext, id: string) {
				const path = id.slice(PREFIX.length)
				this.addWatchFile?.(path)
				const metrics = readFontMetrics(readFileSync(path))
				return { code: `export default ${JSON.stringify(metrics)}`, moduleType: 'js' }
			},
		},
	}
}
