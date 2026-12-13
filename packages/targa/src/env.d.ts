/// Types for `import metrics from './Font.otf?targa-metrics'`. Add `"targa/env"` to `compilerOptions.types`,
/// or `/// <reference types="targa/env" />` to a declaration file.

declare module '*?targa-metrics' {
	const metrics: import('./fonts/metrics').FontMetrics
	export default metrics
}
