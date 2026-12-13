import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/TargaSystem'

@iOS({ language: 'swift', implementation: { className: 'HybridTargaSystem' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridTargaSystem' } })
export declare class TargaSystem extends HybridObject {
	/** Device pixels per point. */
	static getDisplayScale(): number
	/** iOS's Reduce Transparency setting. Always `false` on Android, which has no such setting. */
	static isReduceTransparencyEnabled(): boolean
	static setOnReduceTransparencyChange(listener: (enabled: boolean) => void): void
}
