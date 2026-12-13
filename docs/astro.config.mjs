// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

// GitHub Pages serves the site from https://anultravioletaurora.github.io/Itasha/
export default defineConfig({
	site: 'https://anultravioletaurora.github.io',
	base: '/Itasha',
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'Itasha',
			description:
				'The layer between NitroUI and your app: themes, fonts, icons, materials, components and native toasts from one config.',
			logo: { src: './src/assets/mark.svg', alt: '' },
			favicon: '/favicon.svg',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/anultravioletaurora/Itasha' },
			],
			editLink: {
				baseUrl: 'https://github.com/anultravioletaurora/Itasha/edit/main/docs/',
			},
			customCss: [
				'@fontsource-variable/saira/wdth-italic.css',
				'@fontsource-variable/saira/wdth.css',
				'@fontsource-variable/inter',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/itasha.css',
			],
			components: {
				Banner: './src/components/Banner.astro',
				Hero: './src/components/Hero.astro',
				SiteTitle: './src/components/SiteTitle.astro',
			},
			expressiveCode: {
				themes: ['github-dark-default', 'github-light-default'],
				styleOverrides: {
					borderRadius: '0',
					codeFontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
					frames: { editorActiveTabIndicatorTopColor: 'var(--itasha-pink)' },
				},
			},
			sidebar: [
				{ label: 'Start here', items: [{ autogenerate: { directory: 'start-here' } }] },
				{ label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
				{ label: 'Project', items: [{ autogenerate: { directory: 'project' } }] },
			],
		}),
	],
})
