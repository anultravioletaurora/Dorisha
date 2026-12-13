import { plugin } from 'bun'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { readFontMetrics } from './fonts/metrics'

const QUERY = '?dorisha-metrics'

/** Lets Bun (`bun test`, `bun run`) import `*.otf?dorisha-metrics` like the bundler plugin does. Preload it. */
plugin({
	name: 'dorisha-metrics',
	setup(build) {
		build.onResolve({ filter: /\?dorisha-metrics$/ }, (args) => ({
			path: resolve(dirname(args.importer), args.path.slice(0, -QUERY.length)),
			namespace: 'dorisha-metrics',
		}))
		build.onLoad({ filter: /.*/, namespace: 'dorisha-metrics' }, (args) => ({
			exports: { default: readFontMetrics(readFileSync(args.path)) },
			loader: 'object',
		}))
	},
})
