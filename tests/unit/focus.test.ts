import { describe, expect, it, vi } from 'vitest';
import { focusAutofocusElement, focusElement, getAutofocusElement } from '../../src/focus.js';

function create(html: string): HTMLElement[] {
	document.body.innerHTML = html;
	return Array.from(document.body.children) as HTMLElement[];
}

/** jsdom neither blocks focus in inert/modal contexts nor supports showModal() */
function preventFocus(el: HTMLElement) {
	return vi.spyOn(el, 'focus').mockImplementation(() => {});
}

function mockModal(modal: Element) {
	const querySelector = document.querySelector.bind(document);
	return vi
		.spyOn(document, 'querySelector')
		.mockImplementation((selector: string) =>
			selector === 'dialog:modal' ? modal : querySelector(selector)
		);
}

describe('focus', () => {
	describe('focusElement', () => {
		it('focuses an element', () => {
			const [element] = create('<button></button>');
			focusElement(element);
			expect(document.activeElement).toBe(element);
		});

		it('prevents scroll on focus', () => {
			const [element] = create('<button></button>');
			const focusMock = vi.spyOn(element, 'focus');
			focusElement(element);
			expect(focusMock).toHaveBeenCalledWith({ preventScroll: true });
		});

		it('accepts an element selector', () => {
			const [element] = create('<button></button>');
			focusElement('button');
			expect(document.activeElement).toBe(element);
		});

		it('fails silently for missing elements', () => {
			// @ts-expect-error invalid argument
			expect(() => focusElement(null)).not.toThrow();
			expect(() => focusElement('input')).not.toThrow();
		});

		it('does not set a tabindex on natively focusable elements', () => {
			const [element] = create('<button></button>');
			focusElement(element);
			expect(element.hasAttribute('tabindex')).toBe(false);
		});

		it('sets a tabindex on the body', () => {
			create('');
			focusElement(document.body);
			expect(document.body.getAttribute('tabindex')).toBe('-1');
		});

		it('focuses anchors without href', () => {
			const [element] = create('<a name="anchor">Anchor</a>');
			focusElement(element);
			expect(document.activeElement).toBe(element);
			expect(element.getAttribute('tabindex')).toBe('-1');
		});

		it('keeps a custom negative tabindex', () => {
			const [element] = create('<div tabindex="-2"></div>');
			focusElement(element);
			expect(document.activeElement).toBe(element);
			expect(element.getAttribute('tabindex')).toBe('-2');
		});

		it('does not set a tabindex on disabled elements', () => {
			const [element] = create('<button disabled></button>');
			focusElement(element);
			expect(document.activeElement).not.toBe(element);
			expect(element.hasAttribute('tabindex')).toBe(false);
		});

		it('restores the previous tabindex', () => {
			const [element] = create('<button tabindex="4"></button>');
			focusElement(element);
			expect(element.tabIndex).toBe(4);
		});
	});

	describe('focus warnings', () => {
		it('warns if the selector matches nothing', () => {
			const warnMock = vi.spyOn(console, 'warn');
			create('');
			focusElement('main');
			expect(warnMock).toHaveBeenCalledWith(
				`SwupA11yPlugin: Can't focus "main": no element found`
			);
		});

		it('does not warn if focus worked', () => {
			const warnMock = vi.spyOn(console, 'warn');
			create('<main></main>');
			focusElement('main');
			expect(warnMock).not.toHaveBeenCalled();
		});

		it('warns if the element is inside an inert container', () => {
			const warnMock = vi.spyOn(console, 'warn');
			const [container] = create('<div inert><main></main></div>');
			preventFocus(container.firstElementChild as HTMLElement);
			focusElement('main');
			expect(warnMock).toHaveBeenCalledWith(
				`SwupA11yPlugin: Can't focus "main": element is inside an inert container`
			);
		});

		it('warns if a modal dialog is open', () => {
			const warnMock = vi.spyOn(console, 'warn');
			const [main, dialog] = create('<main></main><dialog open></dialog>');
			preventFocus(main);
			const querySelectorMock = mockModal(dialog);
			focusElement('main');
			querySelectorMock.mockRestore();
			expect(warnMock).toHaveBeenCalledWith(
				`SwupA11yPlugin: Can't focus "main": a modal <dialog> is open`
			);
		});

		it('warns generically if the cause is unknown', () => {
			const warnMock = vi.spyOn(console, 'warn');
			const [element] = create('<div id="target"></div>');
			preventFocus(element);
			focusElement(element);
			expect(warnMock).toHaveBeenCalledWith(
				`SwupA11yPlugin: Can't focus "#target": element could not be focused`
			);
		});
	});

	describe('getAutofocusElement', () => {
		it('finds the first autofocus element', () => {
			const [first] = create('<button autofocus></button><input autofocus>');
			expect(getAutofocusElement()).toBe(first);
		});

		it('ignores elements in inert containers', () => {
			create('<div inert><button autofocus></button></div>');
			expect(getAutofocusElement()).toBeUndefined();
		});

		it('ignores elements in aria-disabled containers', () => {
			create('<div aria-disabled><button autofocus></button></div>');
			expect(getAutofocusElement()).toBeUndefined();
		});

		it('ignores elements in aria-hidden containers', () => {
			create('<div aria-hidden="true"><button autofocus></button></div>');
			expect(getAutofocusElement()).toBeUndefined();
		});
	});

	describe('focusAutofocusElement', () => {
		it('focuses the autofocus element', () => {
			const [element] = create('<button autofocus></button>');
			const focusMock = vi.spyOn(element, 'focus');
			focusAutofocusElement();
			expect(focusMock).toHaveBeenCalledWith();
		});
	});
});
