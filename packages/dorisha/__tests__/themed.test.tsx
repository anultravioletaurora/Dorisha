import { afterEach, describe, expect, it } from 'bun:test'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { View } from 'unistyles'
import { defineDorisha } from '../src/config'
import { DorishaProvider, themed } from '../src/theme'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: ReactTestRenderer | undefined

afterEach(async () => {
	await act(async () => root?.unmount())
	root = undefined
})

describe('themed', () => {
	it('styles a view with any theme key', async () => {
		const dorisha = defineDorisha({ palettes: { haze: { light: { background: '#ffffff', primary: '#4b0fd6' } } } })
		await act(async () => {
			root = create(
				<DorishaProvider config={dorisha as never}>
					<View
						style={[
							themed.background('primary' as never),
							themed.border('background' as never),
							themed.text('primary' as never),
						]}
					/>
				</DorishaProvider>,
			)
		})
		const view = root!.root.find((node) => 'uni' in node.props)
		// A view takes no text colour, so text's colour is left out of the view's style.
		expect(view.props.uni.resolved.buckets.style).toEqual({ background: '#4b0fd6', borderColor: '#ffffff' })
	})
})
