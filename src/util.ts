export function createElement(html: string): HTMLElement {
	const template = document.createElement('template');
	template.innerHTML = html;
	return template.content.children[0] as HTMLElement;
}

export function parseTemplate(str: string, replacements: Record<string, string>): string {
	return Object.keys(replacements).reduce((str, key) => {
		return str.replace(`{${key}}`, replacements[key] || '');
	}, str || '');
}

/** Check for an open modal dialog that doesn't contain `el` and thus makes it inert */
export function getBlockingModal(el: Element): Element | null {
	try {
		const modal = document.querySelector('dialog:modal');
		return modal && !modal.contains(el) ? modal : null;
	} catch {
		// Browsers without `:modal` support throw a SyntaxError
		return null;
	}
}

export function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
