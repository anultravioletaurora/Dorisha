import { plugin } from 'bun'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { readFontMetrics } from './fonts/metrics'

const QUERY = '?targa-metrics'

/** Lets Bun (`bun test`, `bun run`) import `*.otf?targa-metrics` like the bundler plugin does. Preload it. */
plugin({
	name: 'targa-metrics',
	setup(build) {
		build.onResolve({ filter: /\?targa-metrics$/ }, (args) => ({
			path: resolve(dirname(args.importer), args.path.slice(0, -QUERY.length)),
			namespace: 'targa-metrics',
		}))
		build.onLoad({ filter: /.*/, namespace: 'targa-metrics' }, (args) => ({
			exports: { default: readFontMetrics(readFileSync(args.path)) },
			loader: 'object',
		}))
	},
})
