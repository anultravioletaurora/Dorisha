// Changes system settings for the harness tests, which can't from inside the app. The harness starts this before a run
// (see "harness" in app.json) and forwards its port to Android devices, so tests reach it at http://127.0.0.1:9877.
//
//   POST /font-scale?platform=ios|android&size=larger|default
//
// iOS changes the booted simulator's Dynamic Type size; Android the device's font scale. Both apply to the one booted
// simulator or connected device, which is how the harness runs in CI.

const PORT = 9877

const commands = {
	ios: {
		larger: ['xcrun', 'simctl', 'ui', 'booted', 'content_size', 'extra-extra-large'],
		default: ['xcrun', 'simctl', 'ui', 'booted', 'content_size', 'large'],
	},
	android: {
		larger: ['adb', 'shell', 'settings', 'put', 'system', 'font_scale', '1.3'],
		default: ['adb', 'shell', 'settings', 'put', 'system', 'font_scale', '1.0'],
	},
} as const

Bun.serve({
	port: PORT,
	hostname: '127.0.0.1',
	async fetch(request) {
		const url = new URL(request.url)
		if (request.method !== 'POST' || url.pathname !== '/font-scale') return new Response('Not found', { status: 404 })
		const platform = url.searchParams.get('platform')
		const size = url.searchParams.get('size')
		if ((platform !== 'ios' && platform !== 'android') || (size !== 'larger' && size !== 'default')) {
			return new Response('Pass platform=ios|android and size=larger|default', { status: 400 })
		}
		const run = Bun.spawn([...commands[platform][size]], { stdout: 'pipe', stderr: 'pipe' })
		const [code, err] = await Promise.all([run.exited, new Response(run.stderr).text()])
		return code === 0 ? new Response('ok') : new Response(err, { status: 500 })
	},
})
