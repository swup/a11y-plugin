import { getUnfocusableReason } from './diagnostics.js';
import { __DEV__, log, logIf } from './util.js';

export function focusElement(elementOrSelector: string | HTMLElement) {
	let el: HTMLElement | null;
	if (typeof elementOrSelector === 'string') {
		el = document.querySelector<HTMLElement>(elementOrSelector);
		if (__DEV__) logIf(!el, 'error', `Can't focus "${elementOrSelector}": no element found`);
		if (!el) return;
	} else {
		el = elementOrSelector;
	}

	if (!(el instanceof HTMLElement) || el.matches(':disabled')) return;

	/** Make implicit `tabindex === -1` explicit as an attribute */
	if (el.tabIndex === -1) {
		el.setAttribute('tabindex', '-1');
	}

	/** Try focussing */
	el.focus({ preventScroll: true });

	/**
	 * Handle elements that report a tabindex of 0 but are still not
	 * focussable natively (e.g. <a name="foo"> without a href)
	 */
	if (document.activeElement !== el && !el.hasAttribute('tabindex')) {
		el.setAttribute('tabindex', '-1');
		el.focus({ preventScroll: true });
		if (document.activeElement !== el) el.removeAttribute('tabindex');
	}

	if (__DEV__) {
		const label =
			typeof elementOrSelector === 'string' ? elementOrSelector : getElementLabel(el);
		logIfUnfocused(el, `"${label}"`);
	}
}

function getElementLabel(el: HTMLElement): string {
	return el.id ? `#${el.id}` : el.tagName.toLowerCase();
}

function logIfUnfocused(el: HTMLElement, label: string): void {
	if (document.activeElement !== el) {
		log('error', `Can't focus ${label}: ${getUnfocusableReason(el)}`);
	}
}

export function focusAutofocusElement(): boolean {
	const autofocusEl = getAutofocusElement();
	if (!autofocusEl) return false;

	if (autofocusEl !== document.activeElement) {
		// Only focus if not already focused
		// No preventScroll flag here, as probably intended with autofocus
		autofocusEl.focus();
	}

	if (__DEV__) logIfUnfocused(autofocusEl, `[autofocus] "${getElementLabel(autofocusEl)}"`);
	return true;
}

export function getAutofocusElement(): HTMLElement | undefined {
	const focusEl = document.querySelector<HTMLElement>('body [autofocus]');
	if (focusEl && !focusEl.closest('[inert], [aria-disabled], [aria-hidden="true"]')) {
		return focusEl;
	}
}
