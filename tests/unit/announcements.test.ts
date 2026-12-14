import { describe, expect, it, vi } from 'vitest';
import {
	Announcer,
	PageAnnouncementOptions,
	defaultAnnouncements,
	getPageAnnouncement
} from '../../src/announcements.js';

describe('announcer', () => {
	describe('live region', () => {
		it('creates an empty live region', () => {
			const announcer = new Announcer();
			const region = announcer.region;

			expect(region).toBeInstanceOf(HTMLElement);
			expect(region.id).toBe('swup-announcer');
			expect(region.getAttribute('aria-live')).toBe('assertive');
			expect(region.parentNode).toBe(document.body);
			expect(region.textContent).toBe('');
		});

		it('creates an invisible live region', () => {
			const announcer = new Announcer();
			const region = announcer.region;

			expect(region.style.position).toBe('absolute');
			expect(region.style.top).toBe('0px');
			expect(region.style.left).toBe('0px');
		});

		it('reuses existing live region', () => {
			const existingRegion = document.createElement('div');
			existingRegion.id = 'swup-announcer';
			document.body.appendChild(existingRegion);

			const announcer = new Announcer();
			expect(announcer.region).toBe(existingRegion);
		});
	});

	describe('announce', () => {
		it('returns a promise', () => {
			const announcer = new Announcer();
			expect(announcer.announce('Hello')).toBeInstanceOf(Promise);
		});

		it('adds the announcement to the live region', async () => {
			const announcer = new Announcer();
			await announcer.announce('Hello');
			expect(announcer.region.textContent).toBe('Hello');
		});

		it('modifies each announcement to make it unique', async () => {
			const announcer = new Announcer();
			const region = announcer.region;

			await announcer.announce('Hello');
			expect(region.textContent).toBe('Hello');
			await announcer.announce('Hello');
			expect(region.textContent).toBe('Hello.');
			await announcer.announce('Hello');
			expect(region.textContent).toBe('Hello');
		});

		it('clears the live region after a timeout', async () => {
			vi.useFakeTimers();
			const announcer = new Announcer();
			const announced = announcer.announce('Hello');
			await vi.advanceTimersByTimeAsync(0);
			await announced;
			expect(announcer.region.textContent).toBe('Hello');
			await vi.advanceTimersByTimeAsync(announcer.clearAfter);
			expect(announcer.region.textContent).toBe('');
			vi.useRealTimers();
		});

		it('restarts the clear timeout on each announcement', async () => {
			vi.useFakeTimers();
			const announcer = new Announcer();
			announcer.announce('Hello');
			await vi.advanceTimersByTimeAsync(announcer.clearAfter - 1000);
			announcer.announce('World');
			await vi.advanceTimersByTimeAsync(announcer.clearAfter - 1000);
			expect(announcer.region.textContent).toBe('World');
			await vi.advanceTimersByTimeAsync(1000);
			expect(announcer.region.textContent).toBe('');
			vi.useRealTimers();
		});
	});

	describe('announcement errors', () => {
		it('does not log if the live region is accessible', async () => {
			const errorMock = vi.spyOn(console, 'error');
			await new Announcer().announce('Hello');
			expect(errorMock).not.toHaveBeenCalled();
		});

		it('logs an error if the announcement will likely not be read', async () => {
			const errorMock = vi.spyOn(console, 'error');
			document.body.setAttribute('inert', '');
			await new Announcer().announce('Hello');
			document.body.removeAttribute('inert');
			expect(errorMock).toHaveBeenCalledWith(
				'SwupA11yPlugin: Announcement "Hello" will likely not be read: live region is inside an [inert] container'
			);
		});
	});
});

describe('getPageAnnouncement', () => {
	const announcements = {
		visit: 'Loaded {title}',
		url: 'page at {url}'
	};

	const multiLangAnnouncements = {
		'en': {
			visit: 'Loaded {title}',
			url: 'page at {url}'
		},
		'de': {
			visit: '{title} geladen',
			url: 'Seite unter {url}'
		},
		'*': {
			visit: '{title}',
			url: '{url}'
		}
	};

	const defaults: PageAnnouncementOptions = { headingSelector: 'h1', announcements };

	describe('headings', () => {
		it('gets heading title', () => {
			document.body.innerHTML = '<h1>Title</h1>';
			const announcement = getPageAnnouncement(defaults);
			expect(announcement).toBe('Loaded Title');
		});

		it('collapses whitespace in the heading', () => {
			document.body.innerHTML = '<h1>\n\t\tMulti\n  line\n</h1>';
			expect(getPageAnnouncement(defaults)).toBe('Loaded Multi line');
		});

		it('ignores whitespace-only headings', () => {
			document.body.innerHTML = '<h1>\n  </h1>';
			document.title = 'Document';
			expect(getPageAnnouncement(defaults)).toBe('Loaded Document');
			document.title = '';
		});

		it('prefers heading label', () => {
			document.body.innerHTML = '<h1 aria-label="Label">Title</h1>';
			const announcement = getPageAnnouncement(defaults);
			expect(announcement).toBe('Loaded Label');
		});

		it('uses heading selector', () => {
			document.body.innerHTML = '<h2>Section</h2><h1>Title</h1>';
			const announcement = getPageAnnouncement(defaults);
			expect(announcement).toBe('Loaded Title');
		});

		it('makes heading selector configurable', () => {
			document.body.innerHTML = '<h1>Title</h1><h2>Section</h2>';
			const announcement = getPageAnnouncement({ ...defaults, headingSelector: 'h2' });
			expect(announcement).toBe('Loaded Section');
		});

		it('tries different selectors in order', () => {
			document.body.innerHTML = '<h1>Logo</h1><main><h1>Title</h1></main>';
			const announcement = getPageAnnouncement({
				...defaults,
				headingSelector: ['main h1', 'h1']
			});
			expect(announcement).toBe('Loaded Title');
		});
	});

	describe('fallbacks', () => {
		it('uses document title if no heading is found', () => {
			document.title = 'Document';
			document.body.innerHTML = '';
			const announcement = getPageAnnouncement(defaults);
			expect(announcement).toBe('Loaded Document');
		});

		it('uses url if no title is found', () => {
			document.body.innerHTML = '';
			document.title = '';
			const announcement = getPageAnnouncement(defaults);
			expect(announcement).toBe('Loaded page at /');
		});

		it('warns about missing heading', () => {
			const warnMock = vi.spyOn(console, 'warn');
			document.body.innerHTML = '';
			getPageAnnouncement(defaults);
			expect(warnMock).toHaveBeenCalledWith(
				expect.stringContaining('No main heading (h1) found on new page')
			);
		});
	});

	describe('multi-language', () => {
		const multiLangDefaults: PageAnnouncementOptions = {
			headingSelector: 'h1',
			announcements: multiLangAnnouncements
		};

		it('uses the current language for announcements', () => {
			document.documentElement.lang = 'de';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement(multiLangDefaults);
			expect(announcement).toBe('Page geladen');
		});

		it('falls back to default language', () => {
			document.documentElement.lang = 'it';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement(multiLangDefaults);
			expect(announcement).toBe('Page');
		});

		it('falls back to the primary language subtag', () => {
			document.documentElement.lang = 'de-DE';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement(multiLangDefaults);
			expect(announcement).toBe('Page geladen');
		});

		it('prefers more specific language tags', () => {
			document.documentElement.lang = 'de-CH';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					...multiLangAnnouncements,
					'de-CH': { visit: '{title} gladä', url: '{url}' }
				}
			});
			expect(announcement).toBe('Page gladä');
		});

		it('falls back one subtag at a time', () => {
			document.documentElement.lang = 'zh-Hant-TW';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					...multiLangAnnouncements,
					'zh': { visit: '已加载 {title}', url: '{url}' },
					'zh-Hant': { visit: '已載入 {title}', url: '{url}' }
				}
			});
			expect(announcement).toBe('已載入 Page');
		});

		it('does not match less specific languages to more specific keys', () => {
			document.documentElement.lang = 'fr';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					...multiLangAnnouncements,
					'fr-FR': { visit: '{title} chargé', url: '{url}' }
				}
			});
			expect(announcement).toBe('Page');
		});

		it('falls back to default announcements if no translation matches', () => {
			document.documentElement.lang = 'en';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					de: { visit: 'Navigiert zu: {title}', url: 'Neue Seite unter {url}' }
				}
			});
			expect(announcement).toBe('Navigated to: Page');
		});

		it('warns if no translation matches', () => {
			const warnMock = vi.spyOn(console, 'warn');
			document.documentElement.lang = 'fr-CA';
			document.body.innerHTML = '<h1>Page</h1>';
			getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					de: { visit: '{title}', url: '{url}' },
					en: { visit: '{title}', url: '{url}' }
				}
			});
			expect(warnMock).toHaveBeenCalledWith(
				'SwupA11yPlugin: No announcement translation matches <html lang="fr-CA"> and there is no "*" fallback. Using the default templates. Available: de, en'
			);
		});

		it('warns if the default announcements are used on a non-English page', () => {
			const warnMock = vi.spyOn(console, 'warn');
			document.documentElement.lang = 'de-DE';
			document.body.innerHTML = '<h1>Page</h1>';
			getPageAnnouncement({ announcements: defaultAnnouncements });
			expect(warnMock).toHaveBeenCalledWith(
				'SwupA11yPlugin: Using the default English announcements on a page with <html lang="de-DE">. Pass translated announcements to the plugin.'
			);
		});

		it.each(['en', 'en-US', 'EN-gb', ''])(
			'does not warn about default announcements with lang="%s"',
			(lang) => {
				const warnMock = vi.spyOn(console, 'warn');
				document.documentElement.lang = lang;
				document.body.innerHTML = '<h1>Page</h1>';
				getPageAnnouncement({ announcements: defaultAnnouncements });
				expect(warnMock).not.toHaveBeenCalled();
			}
		);

		it('does not warn about custom announcements on a non-English page', () => {
			const warnMock = vi.spyOn(console, 'warn');
			document.documentElement.lang = 'de';
			document.body.innerHTML = '<h1>Page</h1>';
			getPageAnnouncement({ announcements: { visit: '{title}', url: '{url}' } });
			expect(warnMock).not.toHaveBeenCalled();
		});

		it('does not warn if the fallback translation matches', () => {
			const warnMock = vi.spyOn(console, 'warn');
			document.documentElement.lang = 'it';
			document.body.innerHTML = '<h1>Page</h1>';
			getPageAnnouncement(multiLangDefaults);
			expect(warnMock).not.toHaveBeenCalled();
		});

		it('falls back to default announcements if there is no lang attribute', () => {
			document.documentElement.removeAttribute('lang');
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					de: { visit: 'Navigiert zu: {title}', url: 'Neue Seite unter {url}' }
				}
			});
			expect(announcement).toBe('Navigated to: Page');
		});

		it('matches the language case-insensitively', () => {
			document.documentElement.lang = 'DE-de';
			document.body.innerHTML = '<h1>Page</h1>';
			const announcement = getPageAnnouncement({
				...multiLangDefaults,
				announcements: {
					...multiLangAnnouncements,
					'de-DE': { visit: '{title} geladen (de-DE)', url: '{url}' }
				}
			});
			expect(announcement).toBe('Page geladen (de-DE)');
		});
	});
});
