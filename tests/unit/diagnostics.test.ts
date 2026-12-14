import { afterEach, describe, expect, it, vi } from 'vitest';
import { getUnannouncableReason, getUnfocusableReason } from '../../src/diagnostics.js';

function create(html: string): HTMLElement[] {
	document.body.replaceChildren(document.createRange().createContextualFragment(html));
	return Array.from(document.body.children) as HTMLElement[];
}

/** jsdom supports neither showModal() nor `:modal` */
function mockModal(modal: Element) {
	const querySelector = document.querySelector.bind(document);
	vi.spyOn(document, 'querySelector').mockImplementation((selector: string) =>
		selector === 'dialog:modal' ? modal : querySelector(selector)
	);
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('getUnfocusableReason', () => {
	it('detects an inert ancestor', () => {
		const [container] = create('<div inert><main></main></div>');
		expect(getUnfocusableReason(container.firstElementChild!)).toBe(
			'element is inside an [inert] container'
		);
	});

	it('detects an open modal that does not contain the element', () => {
		const [main, dialog] = create('<main></main><dialog open></dialog>');
		mockModal(dialog);
		expect(getUnfocusableReason(main)).toBe(
			'a modal <dialog> is open that does not contain the element'
		);
	});

	it('ignores an open modal that contains the element', () => {
		const [dialog] = create('<dialog open><button></button></dialog>');
		mockModal(dialog);
		expect(getUnfocusableReason(dialog.firstElementChild!)).toBe(
			'element could not be focused'
		);
	});

	it('ignores non-modal open dialogs', () => {
		const [main] = create('<main></main><dialog open></dialog>');
		expect(getUnfocusableReason(main)).toBe('element could not be focused');
	});
});

describe('getUnannouncableReason', () => {
	it('returns nothing for an accessible region', () => {
		const [region] = create('<p aria-live="assertive"></p>');
		expect(getUnannouncableReason(region)).toBeUndefined();
	});

	it('detects an inert ancestor', () => {
		const [container] = create('<div inert><p></p></div>');
		expect(getUnannouncableReason(container.firstElementChild!)).toBe(
			'live region is inside an [inert] container'
		);
	});

	it('detects an aria-hidden ancestor', () => {
		const [container] = create('<div aria-hidden="true"><p></p></div>');
		expect(getUnannouncableReason(container.firstElementChild!)).toBe(
			'live region is inside an [aria-hidden="true"] container'
		);
	});

	it('detects an open modal that does not contain the region', () => {
		const [region, dialog] = create('<p></p><dialog open></dialog>');
		mockModal(dialog);
		expect(getUnannouncableReason(region)).toBe(
			'live region is outside of an open modal <dialog>'
		);
	});

	it('ignores an open modal that contains the region', () => {
		const [dialog] = create('<dialog open><p></p></dialog>');
		mockModal(dialog);
		expect(getUnannouncableReason(dialog.firstElementChild!)).toBeUndefined();
	});
});
