/// Types for `import metrics from './Font.otf?itasha-metrics'`. Add `"itasha/env"` to `compilerOptions.types`,
/// or `/// <reference types="itasha/env" />` to a declaration file.

declare module '*?itasha-metrics' {
	const metrics: import('./fonts/metrics').FontMetrics
	export default metrics
}
