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

export interface GlassProps {
	effect: LiquidGlassEffect
	interactive: boolean
	tintColor?: PackedColor
}

export type ResolvedMaterial =
	| { kind: 'glass'; props: GlassProps; style?: undefined }
	| { kind: 'solid'; props?: undefined; style: StyleProp }

export interface MaterialOptions {
	/** A theme colour that replaces the material's glass tint and solid background. */
	tint?: ThemeKey
}

const surfaceStyles = StyleSheet.create((theme) => ({
	solid: (name: MaterialName) => getDorisha().materials(theme as never)[name]?.solid as never,
}))

export interface MaterialEnvironment {
	glassSupported: boolean
	reduceTransparency: boolean
}

/** `useMaterial` without hooks: how `name` draws with `theme` on a device like `environment`. */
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

export type SurfaceProps = Omit<ComponentProps<typeof View>, 'style' | 'children'> & {
	material: MaterialName
	tint?: ThemeKey
	style?: StyleProp
	children?: ReactNode
}

/** A view drawn in one of your theme's materials: Liquid Glass on iOS 26 and later, its solid style elsewhere. */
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
