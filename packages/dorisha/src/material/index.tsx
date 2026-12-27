import type { ComponentProps, ReactNode } from 'react'
import { isLiquidGlassSupported, LiquidGlassView, type LiquidGlassEffect } from 'nitro-ui-glass'
import { processColor } from 'nitro-ui-renderer'
import { createUnistylesComponent, StyleSheet, View, type StyleProp } from 'unistyles'
import { glassTint, type PackedColor } from '../color'
import { getDorisha, type Material, type MaterialName, type Dorisha, type ThemeKey } from '../config'
import { getRippleSupport, RippleView } from '../native'
import { useReduceTransparency } from '../accessibility'
import { themed, useDorishaState } from '../theme'

export { useReduceTransparency }

/** Props for `LiquidGlassView` that draw a material as glass. */
export interface GlassProps {
	/** The Liquid Glass variant. */
	effect: LiquidGlassEffect
	/** Whether the glass reacts to touches. */
	interactive: boolean
	/** The tint, already at the material's tint alpha. */
	tintColor?: PackedColor
}

/** How a solid material shows presses with Material's touch ripple. */
export interface RippleProps {
	/** The ripple's colour, or `undefined` for the platform's. */
	color?: PackedColor
}

/**
 * How a material draws on this device: `glass` with props for `LiquidGlassView`, or `solid` with a style for a plain
 * view, and a `ripple` where the device draws one.
 */
export type ResolvedMaterial =
	| { kind: 'glass'; props: GlassProps; style?: undefined; ripple?: undefined }
	| { kind: 'solid'; props?: undefined; style: StyleProp; ripple?: RippleProps }

/**
 * Whether this device draws Material's touch ripple: Android, on a build that has Dorisha's native ripple. Apps that
 * update their JavaScript over the air can reach builds from before Dorisha had it, which keep their other press
 * feedback.
 */
export const isRippleSupported: boolean = getRippleSupport()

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
	/** Whether the device draws Material's touch ripple. Defaults to `false`. */
	rippleSupported?: boolean
}

/** A material's ripple, from its Material 3 tier or, without one, its glass: interactive glass ripples. */
function rippleOf(material: Material, environment: MaterialEnvironment): RippleProps | undefined {
	if (!environment.rippleSupported) return undefined
	const ripple = material.material === undefined ? material.glass?.interactive : material.material.ripple
	if (!ripple) return undefined
	return ripple === true || ripple.color === undefined ? {} : { color: processColor(ripple.color) }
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

	const ripple = rippleOf(material, environment)
	return {
		kind: 'solid',
		style:
			options.tint === undefined
				? surfaceStyles.solid(name as MaterialName)
				: [surfaceStyles.solid(name as MaterialName), themed.background(options.tint)],
		...(ripple === undefined ? {} : { ripple }),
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
		rippleSupported: getRippleSupport(),
	})
}

const GlassView = createUnistylesComponent(LiquidGlassView, 'View')

const RippleSurface = createUnistylesComponent(RippleView, 'View')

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
 * A view drawn in one of your theme's materials: Liquid Glass on iOS 26 and later, its solid style elsewhere, with
 * Material's touch ripple on Android when the material asks for one.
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
	const solidStyle = style === undefined ? resolved.style : [resolved.style, style]
	if (resolved.ripple !== undefined) {
		return (
			<RippleSurface {...(props as object)} rippleColor={resolved.ripple.color} style={solidStyle}>
				{children}
			</RippleSurface>
		)
	}
	return (
		<View {...props} style={solidStyle}>
			{children}
		</View>
	)
}
