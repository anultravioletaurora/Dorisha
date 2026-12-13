import { useSyncExternalStore, type ComponentProps, type ReactNode } from 'react'
import { isLiquidGlassSupported, LiquidGlassView, type LiquidGlassEffect } from 'nitro-ui-glass'
import { createUnistylesComponent, StyleSheet, View, type StyleProp } from 'unistyles'
import { glassTint, type PackedColor } from '../color'
import { getDorisha, type MaterialName, type Dorisha, type ThemeKey } from '../config'
import { isReduceTransparencyEnabled, onReduceTransparencyChange } from '../native'
import { themed, useDorishaState } from '../theme'

let reduceTransparency: boolean | undefined
const readReduceTransparency = () => (reduceTransparency ??= isReduceTransparencyEnabled())
const subscribeReduceTransparency = (listener: () => void) =>
	onReduceTransparencyChange((enabled) => {
		reduceTransparency = enabled
		listener()
	})

/** Whether iOS's Reduce Transparency is on. Always `false` on Android. */
export function useReduceTransparency(): boolean {
	return useSyncExternalStore(subscribeReduceTransparency, readReduceTransparency)
}

/** Props for `LiquidGlassView` that draw a material as glass. */
export interface GlassProps {
	/** The Liquid Glass variant. */
	effect: LiquidGlassEffect
	/** Whether the glass reacts to touches. */
	interactive: boolean
	/** The tint, already at the material's tint alpha. */
	tintColor?: PackedColor
}

/**
 * How a material draws on this device: `glass` with props for `LiquidGlassView`, or `solid` with a style for a plain
 * view.
 */
export type ResolvedMaterial =
	| { kind: 'glass'; props: GlassProps; style?: undefined }
	| { kind: 'solid'; props?: undefined; style: StyleProp }

/** Changes to how a material draws in one place. */
export interface MaterialOptions {
	/** A theme colour that replaces the material's glass tint and solid background. */
	tint?: ThemeKey
}

const surfaceStyles = StyleSheet.create((theme) => ({
	solid: (name: MaterialName) => getDorisha().materials(theme as never)[name]?.solid as never,
}))

/** The device a material is resolved for. */
export interface MaterialEnvironment {
	/** Whether the device can draw Liquid Glass: iOS 26 and later. */
	glassSupported: boolean
	/** Whether iOS's Reduce Transparency is on. */
	reduceTransparency: boolean
}

/**
 * `useMaterial` without hooks: how `name` draws with `theme` on a device like `environment`. Useful in tests.
 *
 * @param config The config whose materials to read.
 * @param theme The theme's values.
 * @param name The material to resolve.
 * @param options Changes for this one surface, such as a `tint`.
 * @param environment The device to resolve for.
 *
 * @throws When the config has no material called `name`.
 */
export function resolveMaterial(
	config: Dorisha,
	theme: Record<string, unknown>,
	name: string,
	options: MaterialOptions,
	environment: MaterialEnvironment,
): ResolvedMaterial {
	const material = config.materials(theme as never)[name]
	if (material === undefined) throw new Error(`Dorisha has no material named "${name}".`)

	const glass = material.glass
	const values = theme as Record<string, string>
	const useGlass =
		environment.glassSupported &&
		glass !== undefined &&
		!(config.reduceTransparency === 'solid' && environment.reduceTransparency)

	if (useGlass) {
		const tint = options.tint === undefined ? glass.tint : values[options.tint]
		return {
			kind: 'glass',
			props: {
				effect: glass.effect ?? 'regular',
				interactive: glass.interactive ?? false,
				...(tint === undefined ? {} : { tintColor: glassTint(tint, glass.tintAlpha) }),
			},
		}
	}

	return {
		kind: 'solid',
		style:
			options.tint === undefined
				? surfaceStyles.solid(name as MaterialName)
				: [surfaceStyles.solid(name as MaterialName), themed.background(options.tint)],
	}
}

/**
 * How a material draws on this device: Liquid Glass where it's supported, otherwise its `solid` style.
 * For components that branch themselves; most can use `<Surface>`.
 *
 * @param name The material to resolve.
 * @param options Changes for this one surface, such as a `tint`.
 *
 * @example
 * ```tsx
 * const accent = useMaterial('accent')
 * const shadow = accent.kind === 'solid' ? { boxShadow } : undefined
 * ```
 */
export function useMaterial(name: MaterialName, options: MaterialOptions = {}): ResolvedMaterial {
	const { config, theme } = useDorishaState()
	const reduceTransparency = useReduceTransparency()
	return resolveMaterial(config as unknown as Dorisha, theme as Record<string, unknown>, name, options, {
		glassSupported: isLiquidGlassSupported,
		reduceTransparency,
	})
}

const GlassView = createUnistylesComponent(LiquidGlassView, 'View')

/** A view's props, plus the material to draw it in. */
export type SurfaceProps = Omit<ComponentProps<typeof View>, 'style' | 'children'> & {
	/** The material to draw in. */
	material: MaterialName
	/** A theme colour that replaces the material's glass tint and solid background. */
	tint?: ThemeKey
	/** Styles on top of the material's own. */
	style?: StyleProp
	/** Views drawn on the surface. */
	children?: ReactNode
}

/**
 * A view drawn in one of your theme's materials: Liquid Glass on iOS 26 and later, its solid style elsewhere.
 *
 * @example <Surface material="accent" tint="danger" layout={{ padding: 12 }} />
 */
export function Surface({ material, tint, style, children, ...props }: SurfaceProps) {
	const resolved = useMaterial(material, { tint })
	if (resolved.kind === 'glass') {
		return (
			<GlassView {...(props as object)} {...resolved.props} style={style}>
				{children}
			</GlassView>
		)
	}
	return (
		<View {...props} style={style === undefined ? resolved.style : [resolved.style, style]}>
			{children}
		</View>
	)
}
