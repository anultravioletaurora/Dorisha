import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { getDisplayScale } from 'dorisha'
import { contrastRatio, useAccessibilitySettings } from 'dorisha/accessibility'
import type { ThemeKey } from 'dorisha/config'
import { Surface } from 'dorisha/material'
import { DorishaProvider, themed, useAppearance, useDisplayMode, usePalette, useTheme, useThemeName } from 'dorisha/theme'
import { TapGestureRecognizer, useSafeAreaInsets, type ColorValue } from 'nitro-ui-renderer'
import { ScrollView, ScrollViewContent, StyleSheet, Text, View } from 'unistyles'
import dorisha, { resetAccents, setAccent, shiftAccent } from './dorisha'
import { ACCENTS, settings, type AppearanceSetting, type PaletteName } from './settings'

const PALETTES = Object.keys(ACCENTS) as PaletteName[]
const APPEARANCES: AppearanceSetting[] = ['system', 'light', 'dark', 'oled']
/** Accents to shift the current palette to. */
const ACCENT_CHOICES: ColorValue[] = ['#E0157A', '#FF6B35', '#F2B705', '#2BB673', '#1E9BD7', '#887BFF', '#B455E0']
/** Every theme value, palette and derived, in the order the swatches show them. */
export const SWATCH_KEYS: ThemeKey[] = [
	'background',
	'card',
	'muted',
	'border',
	'foreground',
	'mutedForeground',
	'primary',
	'primaryPressed',
	'primarySoft',
	'primaryForeground',
]

/** Calls `onPress` when the view is tapped. The latest `onPress` wins, without recreating the recognizer. */
function useTap(onPress: () => void) {
	const latest = useRef(onPress)
	latest.current = onPress
	return useMemo(() => {
		const tap = new TapGestureRecognizer()
		tap.onTap = () => latest.current()
		return [tap]
	}, [])
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
	return (
		<View
			gestureRecognizers={useTap(onPress)}
			style={styles.chip(selected)}
			layout={{ paddingVertical: 8, paddingHorizontal: 14 }}
		>
			<Text style={styles.chipText(selected)} fontSize={15}>
				{label}
			</Text>
		</View>
	)
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<View layout={{ gap: 10 }}>
			<Text style={styles.label} fontSize={13}>
				{title.toUpperCase()}
			</Text>
			{children}
		</View>
	)
}

function Row({ children }: { children: ReactNode }) {
	return <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
}

function AccentDot({ color, onPress }: { color: ColorValue; onPress: () => void }) {
	return (
		<View
			gestureRecognizers={useTap(onPress)}
			style={[styles.dot, { background: color }]}
			layout={{ width: 36, height: 36 }}
		/>
	)
}

/** One theme value: a swatch that switches natively with the theme, and its name. */
function Swatch({ name }: { name: ThemeKey }) {
	return (
		<View layout={{ width: 104, gap: 6 }}>
			<View style={[styles.swatch, themed.background(name)]} layout={{ height: 44 }} />
			<Text style={styles.label} fontSize={11} numberOfLines={1}>
				{name}
			</Text>
		</View>
	)
}

function Header() {
	const name = useThemeName()
	const mode = useDisplayMode()
	return (
		<View layout={{ gap: 4 }}>
			<Text style={styles.title} fontSize={34} fontWeight="bold">
				Dorisha
			</Text>
			<Text style={styles.label} fontSize={15}>
				{`${name} · ${mode} mode`}
			</Text>
		</View>
	)
}

function PaletteControls() {
	const palette = usePalette()
	const appearance = useAppearance()
	return (
		<>
			<Section title="Palette">
				<Row>
					{PALETTES.map((p) => (
						<Chip key={p} label={p} selected={p === palette} onPress={() => settings.set({ palette: p })} />
					))}
				</Row>
			</Section>
			<Section title="Appearance">
				<Row>
					{APPEARANCES.map((a) => (
						<Chip
							key={a}
							label={a}
							selected={a === appearance}
							onPress={() => settings.set({ appearance: a })}
						/>
					))}
				</Row>
			</Section>
		</>
	)
}

function AccentControls() {
	const palette = usePalette()
	const { primary, background } = useTheme()
	const { accents } = useSyncExternalStore(settings.subscribe, settings.get)
	const contrast = contrastRatio(primary, background).toFixed(1)
	return (
		<Section title="Accent">
			<Row>
				{ACCENT_CHOICES.map((color) => (
					<AccentDot key={String(color)} color={color} onPress={() => setAccent(palette, color)} />
				))}
			</Row>
			<Row>
				<Chip label="Lighter" selected={false} onPress={() => shiftAccent(0.06)} />
				<Chip label="Darker" selected={false} onPress={() => shiftAccent(-0.06)} />
				<Chip label="Reset" selected={false} onPress={resetAccents} />
			</Row>
			<Text style={styles.label} fontSize={13}>
				{`Built from ${String(accents[palette])}. Primary on background: ${contrast}:1`}
			</Text>
		</Section>
	)
}

function Materials() {
	const [presses, setPresses] = useState(0)
	return (
		<Section title="Materials">
			<View layout={{ flexDirection: 'row', gap: 12 }}>
				{/* Interactive glass on iOS, a ripple on Android */}
				<Surface
					material="accent"
					style={styles.surface}
					layout={{ flex: 1, padding: 16 }}
					gestureRecognizers={useTap(() => setPresses((count) => count + 1))}
				>
					<Text style={styles.onPrimary} fontSize={15}>
						{presses === 0 ? 'accent: press me' : `accent: pressed ${presses}×`}
					</Text>
				</Surface>
				<Surface material="card" style={styles.surface} layout={{ flex: 1, padding: 16 }}>
					<Text style={styles.title} fontSize={15}>
						card
					</Text>
				</Surface>
			</View>
		</Section>
	)
}

function Accessibility() {
	const a11y = useAccessibilitySettings()
	const onOff = (on: boolean) => (on ? 'on' : 'off')
	const lines = [
		`Display scale ${getDisplayScale()}×, text size ${a11y.fontScale.toFixed(2)}×`,
		`Reduce Transparency ${onOff(a11y.reduceTransparency)}, Reduce Motion ${onOff(a11y.reduceMotion)}`,
		`Bold Text ${onOff(a11y.boldText)}, Increase Contrast ${onOff(a11y.increaseContrast)}`,
	]
	return (
		<Section title="Accessibility">
			{lines.map((line) => (
				<Text key={line} style={styles.title} fontSize={14}>
					{line}
				</Text>
			))}
		</Section>
	)
}

/** The whole example screen, without its provider. Tests render it inside their own. */
export function Showcase() {
	const insets = useSafeAreaInsets()
	return (
		<ScrollView style={styles.screen}>
			<ScrollViewContent
				layout={{
					paddingTop: insets.top + 16,
					paddingBottom: insets.bottom + 32,
					paddingHorizontal: 20,
					gap: 28,
				}}
			>
				<Header />
				<PaletteControls />
				<AccentControls />
				<Section title="Theme values">
					<Row>
						{SWATCH_KEYS.map((key) => (
							<Swatch key={key} name={key} />
						))}
					</Row>
				</Section>
				<Materials />
				<Accessibility />
			</ScrollViewContent>
		</ScrollView>
	)
}

export function App() {
	return (
		<DorishaProvider config={dorisha}>
			<Showcase />
		</DorishaProvider>
	)
}

const styles = StyleSheet.create((theme) => ({
	screen: { background: theme.background },
	title: { color: theme.foreground },
	label: { color: theme.mutedForeground },
	onPrimary: { color: theme.primaryForeground },
	chip: (selected: boolean) => ({
		background: selected ? theme.primary : theme.muted,
		cornerRadius: 99999,
	}),
	chipText: (selected: boolean) => ({ color: selected ? theme.primaryForeground : theme.foreground }),
	dot: { cornerRadius: 18, borderColor: theme.border, borderWidth: 2 },
	swatch: { cornerRadius: 12, borderColor: theme.border, borderWidth: 1 },
	surface: { cornerRadius: 20 },
}))
