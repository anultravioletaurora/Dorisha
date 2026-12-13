---
title: Components
description: shadcn-style components you copy into your app and own.
sidebar:
  order: 6
---

Dorisha's components work the way [shadcn/ui](https://ui.shadcn.com) does on the web: you don't install them from npm, you **add** them. The CLI copies each component's source into your app, and from then on it's your code. Edit it, restyle it or delete half of it. There's nothing to fork.

```sh
bunx dorisha add button card sheet
```

```
src/components/ui/
├─ button.tsx
├─ card.tsx
└─ sheet.tsx
```

The parts that are hard to get right natively stay in the Dorisha library and are imported by your components: font-aware `Text`, `Pressable` with responder semantics and haptics, `Surface` with native materials, `Icon`, and the motion layer sheets and sliders use. See [Architecture](../../project/architecture/).

## What a component looks like

Components use the same names, variants and composition as shadcn/ui, so the source reads like what you already know.

With **Uniwind** (Tailwind for React Native, from the author of Unistyles), components are styled with `className` and `cva`, exactly like shadcn's:

```tsx title="src/components/ui/button.tsx"
import { cva, type VariantProps } from 'class-variance-authority'
import { Pressable, type PressableProps } from 'dorisha'
import { cn } from '@/lib/utils'

const buttonVariants = cva('flex-row items-center justify-center gap-2 rounded-md', {
	variants: {
		variant: {
			default: 'bg-primary',
			destructive: 'bg-destructive',
			outline: 'border border-input bg-background',
			secondary: 'bg-secondary',
			ghost: '',
			glass: '',               // a native material, see below
		},
		size: {
			default: 'h-10 px-4',
			sm: 'h-9 px-3',
			lg: 'h-11 px-8',
			icon: 'size-10',
		},
	},
	defaultVariants: { variant: 'default', size: 'default' },
})

export function Button({ className, variant, size, ...props }: PressableProps & VariantProps<typeof buttonVariants>) {
	return (
		<Pressable
			className={cn(buttonVariants({ variant, size }), className)}
			material={variant === 'glass' ? 'accent' : undefined}
			{...props}
		/>
	)
}
```

:::note[Pending]
Uniwind support depends on Uniwind running on NitroUI, which still needs confirming. Until then, components are written with Unistyles, below. The variant names and values are the same, so moving between the two is mechanical.
:::

With **Unistyles**, the same component uses `variants` in `StyleSheet.create`:

```tsx title="src/components/ui/button.tsx"
import { StyleSheet } from 'unistyles'
import { Pressable, type PressableProps } from 'dorisha'

type Props = PressableProps & {
	variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'glass'
	size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function Button({ variant = 'default', size = 'default', style, ...props }: Props) {
	styles.useVariants({ variant, size })
	return (
		<Pressable
			style={[styles.button, style]}
			material={variant === 'glass' ? 'accent' : undefined}
			{...props}
		/>
	)
}

const styles = StyleSheet.create((theme) => ({
	button: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: theme.space[2],
		borderRadius: theme.radius.md,
		variants: {
			variant: {
				default: { backgroundColor: theme.colors.primary },
				destructive: { backgroundColor: theme.colors.destructive },
				outline: { borderWidth: 1, borderColor: theme.colors.input, backgroundColor: theme.colors.background },
				secondary: { backgroundColor: theme.colors.secondary },
				ghost: {},
				glass: {},
			},
			size: {
				default: { height: 40, paddingHorizontal: 16 },
				sm: { height: 36, paddingHorizontal: 12 },
				lg: { height: 44, paddingHorizontal: 32 },
				icon: { width: 40, height: 40 },
			},
		},
	},
}))
```

`bunx dorisha init` asks which style you want, and `add` copies that flavour.

## The registry

| Group | Components |
| --- | --- |
| Layout | `Stack`, `XStack`, `YStack`, `Separator` |
| Text | `Text` variants for headings, body and muted text |
| Controls | `Button`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `Input`, `Label`, `Spinner` |
| Surfaces | `Card`, `Sheet`, `Dialog`, `ListItem`, `Badge`, `Avatar`, `Skeleton` |
| Native | `SwipeableRow`, `ContextMenu`, adaptive `ListDetail` |

Composition follows shadcn too: `Card` comes with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` and `CardFooter`; `Sheet` with `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle` and `SheetClose`.

```tsx
<Sheet snapPoints={[85, 50]}>
	<SheetTrigger asChild>
		<Button variant='outline'>Queue</Button>
	</SheetTrigger>
	<SheetContent material='chrome'>
		<SheetHeader>
			<SheetTitle>Up next</SheetTitle>
		</SheetHeader>
		<QueueList />
	</SheetContent>
</Sheet>
```

`Sheet` keeps the native extras: snap points, scroll hand-off at the top, and adapting to a side sheet or popover on wide windows (see [Adaptive design](../adaptive-design/)).

## Staying up to date

Because your copy is yours, fixes don't reach it automatically. `dorisha diff` shows what changed upstream in each component you've added, so you can pull in what you want:

```sh
bunx dorisha diff sheet
```

## Motion

Sheets, sliders, switches and press feedback move with native springs from Dorisha's internal motion layer. On Android they follow Material 3 Expressive's motion scheme; on iOS, the system's own glass and sheet springs. Set your own spring presets in `defineDorisha`. There's no public animation API; see [Introduction](../../start-here/introduction/#non-goals).

## Accessibility

Every component passes through `testID`, `accessibilityLabel` and the right accessibility role, and keeps minimum touch targets of 48 dp / 44 pt.
