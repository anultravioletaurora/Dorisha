import { afterEach, describe, expect, it } from 'bun:test'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { defineDorisha } from '../src/config'
import { Surface } from '../src/material'
import { DorishaProvider } from '../src/theme'
import { setRippleSupported } from '../src/testing'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const dorisha = defineDorisha({
	palettes: { haze: { light: { background: '#ffffff', primary: '#4b0fd6' } } },
	materials: (t) => ({
		button: { glass: { interactive: true }, solid: { background: t.background } },
		tinted: { material: { ripple: { color: t.primary } }, solid: { background: t.background } },
		card: { solid: { background: t.background } },
	}),
})

let root: ReactTestRenderer | undefined

afterEach(async () => {
	setRippleSupported(false)
	await act(async () => root?.unmount())
	root = undefined
})

async function render(material: string) {
	await act(async () => {
		root = create(
			<DorishaProvider config={dorisha as never}>
				<Surface material={material as never} />
			</DorishaProvider>,
		)
	})
	// The innermost element: the native view the surface draws
	return root!.root.findAll(() => true).at(-1)!
}

describe('Surface', () => {
	it('draws a ripple on a device that has one, for a material that asks for it', async () => {
		setRippleSupported(true)
		const surface = await render('button')
		expect('rippleColor' in surface.props).toBe(true)
		expect(surface.props.rippleColor).toBeUndefined()
	})

	it("passes the material's ripple colour", async () => {
		setRippleSupported(true)
		expect((await render('tinted')).props.rippleColor).toBe(0x4b0fd6ff)
	})

	it('draws a plain view without a ripple', async () => {
		setRippleSupported(true)
		expect('rippleColor' in (await render('card')).props).toBe(false)
		setRippleSupported(false)
		expect('rippleColor' in (await render('button')).props).toBe(false)
	})
})
