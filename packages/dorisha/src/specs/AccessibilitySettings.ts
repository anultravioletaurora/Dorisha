/** The system accessibility settings Dorisha follows, read from the platform. */
export interface AccessibilitySettings {
	/** iOS's Reduce Transparency. Always `false` on Android, which has no such setting. */
	reduceTransparency: boolean
	/** iOS's Reduce Motion, or Android's Remove animations (animator duration scale 0). */
	reduceMotion: boolean
	/** iOS's Bold Text, or Android 12's Bold text (a font weight adjustment). */
	boldText: boolean
	/** iOS's Increase Contrast, or Android's High contrast text or contrast level above standard. */
	increaseContrast: boolean
	/** Whether VoiceOver or TalkBack is running. */
	screenReader: boolean
	/** How much the user's text size setting scales body text: 1 is the default size. */
	fontScale: number
}
