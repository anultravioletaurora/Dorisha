import { plugin } from 'bun'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { readFontMetrics } from './fonts/metrics'

const QUERY = '?itasha-metrics'

/** Lets Bun (`bun test`, `bun run`) import `*.otf?itasha-metrics` like the bundler plugin does. Preload it. */
plugin({
	name: 'itasha-metrics',
	setup(build) {
		build.onResolve({ filter: /\?itasha-metrics$/ }, (args) => ({
			path: resolve(dirname(args.importer), args.path.slice(0, -QUERY.length)),
			namespace: 'itasha-metrics',
		}))
		build.onLoad({ filter: /.*/, namespace: 'itasha-metrics' }, (args) => ({
			exports: { default: readFontMetrics(readFileSync(args.path)) },
			loader: 'object',
		}))
	},
})
