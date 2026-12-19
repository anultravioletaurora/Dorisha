// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

// GitHub Pages serves the site from https://anultravioletaurora.github.io/Dorisha/
export default defineConfig({
	site: 'https://anultravioletaurora.github.io',
	base: '/Dorisha',
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: 'Dorisha',
			description:
				'The theme layer for NitroUI apps: themes, fonts, icons, materials and accessibility from one config, for NitroUI components styled with Unistyles.',
			logo: { src: './src/assets/mark.svg', alt: '' },
			favicon: '/favicon.svg',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/anultravioletaurora/Dorisha' },
			],
			editLink: {
				baseUrl: 'https://github.com/anultravioletaurora/Dorisha/edit/main/docs/',
			},
			customCss: [
				'@fontsource-variable/saira/wdth-italic.css',
				'@fontsource-variable/saira/wdth.css',
				'@fontsource-variable/inter',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/dorisha.css',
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
					frames: { editorActiveTabIndicatorTopColor: 'var(--dorisha-pink)' },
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
