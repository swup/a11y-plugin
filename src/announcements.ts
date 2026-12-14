import { Location } from 'swup';
import { Announcements, AnnouncementTranslations, Options } from './index.js';
import { getUnannouncableReason } from './diagnostics.js';
import { __DEV__, createElement, logIf, parseTemplate } from './util.js';

export const defaultAnnouncements: Announcements = {
	visit: 'Navigated to: {title}',
	url: 'New page at {url}'
};

export class Announcer {
	id: string = 'swup-announcer';
	style: string = `position:absolute;top:0;left:0;clip:rect(0 0 0 0);clip-path:inset(50%);overflow:hidden;white-space:nowrap;word-wrap:normal;width:1px;height:1px;`;
	region: HTMLElement;
	clearAfter: number = 7000;
	clearTimer?: ReturnType<typeof setTimeout>;

	constructor() {
		this.region = this.getRegion() ?? this.createRegion();
	}

	getRegion(): HTMLElement | null {
		return document.getElementById(this.id);
	}

	createRegion(): HTMLElement {
		const liveRegion = createElement(
			/*html*/ `<p aria-live="assertive" aria-atomic="true" id="${this.id}" style="${this.style}"></p>`
		);
		document.body.appendChild(liveRegion);
		return liveRegion;
	}

	announce(message: string, delay: number = 0): Promise<void> {
		return new Promise((resolve) => {
			setTimeout(() => {
				clearTimeout(this.clearTimer);

				// Make each message unique to allow reading identical page titles twice in a row
				if (this.region.textContent === message) {
					message = `${message}.`;
				}
				// Clear before announcing
				this.region.textContent = '';
				this.region.textContent = message;
				if (__DEV__) {
					const reason = getUnannouncableReason(this.region);
					logIf(
						reason,
						'error',
						`Announcement "${message}" will likely not be read: ${reason}`
					);
				}

				/**
				 * Remove the text after a short timeout, so that stale messages
				 * won't get read again when reading the whole document.
				 *
				 * Clearing the text doesn't interrupt already-queued messages.
				 */
				this.clearTimer = setTimeout(() => (this.region.textContent = ''), this.clearAfter);

				resolve();
			}, delay);
		});
	}
}

/**
 * Find translation by BCP 47 lookup: `zh-Hant-TW` → `zh-Hant` → `zh` → `*`. Case-insensitive.
 * @see https://www.rfc-editor.org/rfc/rfc4647#section-3.4
 */
export function getTranslation(
	translations: AnnouncementTranslations,
	lang: string
): Announcements | undefined {
	// Make the keys of the translations lowercase
	translations = Object.fromEntries(
		Object.entries(translations).map(([tag, value]) => [tag.toLowerCase(), value])
	);

	/**
	 * Transform the lang tag so that it becomes an array of most to least
	 * specific candidates to match against the provided translations
	 *
	 * e.g. 'zh-hant-tw' => ['zh-hant-tw', 'zh-hant', 'zh']
	 */
	const subtags = lang.toLowerCase().split('-');
	const candidates = subtags.map((_, i) => subtags.slice(0, subtags.length - i).join('-'));

	const match = candidates.find((tag) => translations[tag]);
	return match ? translations[match] : translations['*'];
}

/** Plain templates as-is, or the translation matching `lang` with default templates as fallback */
function getAnnouncementTemplates(
	announcements: Announcements | AnnouncementTranslations,
	lang: string
): Announcements {
	if (typeof announcements.visit === 'string') {
		if (__DEV__) {
			logIf(
				announcements === defaultAnnouncements && lang !== '*' && !/^en\b/i.test(lang),
				'warn',
				`Using the default English announcements on a page with <html lang="${lang}">. ` +
					`Pass translated announcements to the plugin.`
			);
		}
		return announcements as Announcements;
	}

	const translations = announcements as AnnouncementTranslations;
	const translation = getTranslation(translations, lang);
	const available = Object.keys(translations);
	if (__DEV__) {
		logIf(
			!translation && available.length,
			'warn',
			`No announcement translation matches <html lang="${document.documentElement.lang}"> ` +
				`and there is no "*" fallback. Using the default templates. Available: ${available.join(', ')}`
		);
	}
	return translation ?? defaultAnnouncements;
}

export type PageAnnouncementOptions = Pick<Options, 'headingSelector' | 'announcements'>;

export function getPageAnnouncement({
	headingSelector = 'h1',
	announcements = {}
}: PageAnnouncementOptions): string | undefined {
	const lang = document.documentElement.lang || '*';
	const { href, url, pathname: path } = Location.fromUrl(window.location.href);

	const templates = getAnnouncementTemplates(announcements, lang);

	// Look for first heading on page
	const selectors = Array.isArray(headingSelector) ? headingSelector : [headingSelector];
	const headingEl = selectors.reduce(
		(found, selector) => found ?? document.querySelector(selector),
		null as Element | null
	);
	if (__DEV__) {
		logIf(!headingEl, 'warn', `No main heading (${selectors.join(' / ')}) found on new page`);
	}

	// Get page heading from aria attribute or text content
	const heading = (headingEl?.getAttribute('aria-label') || headingEl?.textContent)
		?.replace(/\s+/g, ' ')
		.trim();

	// Fall back to document title, then url if no title was found
	const title = heading || document.title || parseTemplate(templates.url, { href, url, path });

	// Replace {variables} in template
	return parseTemplate(templates.visit, { title, href, url, path });
}
