/// Types for `import metrics from './Font.otf?dorisha-metrics'`. Add `"dorisha/env"` to `compilerOptions.types`,
/// or `/// <reference types="dorisha/env" />` to a declaration file.

declare module '*?dorisha-metrics' {
	const metrics: import('./fonts/metrics').FontMetrics
	export default metrics
}
