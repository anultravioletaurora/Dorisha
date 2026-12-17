import { describe, expect, it } from 'bun:test'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { jsColorMath, type ColorMath } from '../src/color-math'

// The C++ apps run and the JS copy tests run must agree. Compile the C++ on its own and compare them.
const compiler = Bun.which('c++') ?? Bun.which('clang++') ?? Bun.which('g++')

const colors = [0x000000ff, 0xffffffff, 0x887bffff, 0x4b0fd6ff, 0x19181cbf, 0xff066f80, 0x0288d1ff, 0xfcee0aff, 0x00000000]
const amounts = [0, 0.05, 0.1, 0.25, 0.5, 1, -0.2, 2]

type Case = [op: keyof ColorMath, a: number, b: number, c: number]

const cases: Case[] = []
for (const color of colors) {
	cases.push(['relativeLuminance', color, 0, 0])
	for (const amount of amounts) {
		cases.push(['lighten', color, amount, 0], ['darken', color, amount, 0])
	}
	for (const other of colors) {
		cases.push(['contrastRatio', color, other, 0])
		for (const amount of [0, 0.3, 0.5, 1]) cases.push(['mix', color, other, amount])
	}
}

describe.skipIf(compiler === null)('native colour maths', () => {
	it('matches the JS copy', () => {
		const binary = join(mkdtempSync(join(tmpdir(), 'dorisha-color-')), 'color-math')
		const source = new URL('./support/color-math.cpp', import.meta.url).pathname
		const build = Bun.spawnSync([compiler!, '-std=c++20', '-O2', source, '-o', binary])
		expect(build.stderr.toString()).toBe('')
		expect(build.exitCode).toBe(0)

		const input = cases.map((c) => c.join(' ')).join('\n')
		const run = Bun.spawnSync([binary], { stdin: new TextEncoder().encode(input) })
		expect(run.exitCode).toBe(0)
		const native = run.stdout.toString().trim().split('\n').map(Number)
		expect(native).toHaveLength(cases.length)

		cases.forEach(([op, a, b, c], i) => {
			const js = (jsColorMath[op] as (...args: number[]) => number)(a, b, c)
			if (op === 'relativeLuminance' || op === 'contrastRatio') {
				expect(native[i]).toBeCloseTo(js, 12)
			} else {
				expect({ case: cases[i], color: native[i]! >>> 0 }).toEqual({ case: cases[i], color: js })
			}
		})
	})
})
