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

declare const process: { env: { NODE_ENV?: string } };

/** Raw ESM without a bundler has no `process`: define it to prevent a ReferenceError */
const global = globalThis as { process?: { env?: object } };
global.process ??= {};
global.process.env ??= {};

/**
 * Replaced by bundlers; the UMD build defines `production`. Guard call sites with
 * `if (__DEV__)` (not inside helpers), so minifiers strip the messages from production builds
 */
export const __DEV__ = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';

export function log(level: 'warn' | 'error', message: string): void {
	console[level](`SwupA11yPlugin: ${message}`);
}

export function logIf(condition: unknown, level: 'warn' | 'error', message: string): void {
	if (condition) log(level, message);
}

export function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
