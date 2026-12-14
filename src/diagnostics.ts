/** Check if there is an open modal dialog on the current page */
function getOpenModal(): Element | null {
	try {
		return document.querySelector('dialog:modal');
	} catch {
		// Browsers without `:modal` support throw a SyntaxError
		return null;
	}
}

function isOutsideOpenModal(el: Element): boolean {
	const modal = getOpenModal();
	return !!modal && !modal.contains(el);
}

export function getUnfocusableReason(el: Element): string {
	if (el.closest('[inert]')) return 'element is inside an [inert] container';
	if (isOutsideOpenModal(el)) return 'a modal <dialog> is open that does not contain the element';
	return 'element could not be focused';
}

/**
 * Get the reason why the live region might not be announced.
 * This is only a heuristic: we can't know for sure if a screen reader actually reads it
 */
export function getUnannouncableReason(region: Element): string | undefined {
	if (region.closest('[inert]')) return 'live region is inside an [inert] container';
	if (region.closest('[aria-hidden="true"]')) {
		return 'live region is inside an [aria-hidden="true"] container';
	}
	if (isOutsideOpenModal(region)) return 'live region is outside of an open modal <dialog>';
}
