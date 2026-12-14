import { afterEach, describe, expect, it, vi } from 'vitest';
import { logIf } from '../../src/util.js';

/** `__DEV__` is evaluated on import */
async function importUtil(nodeEnv: string) {
	vi.stubEnv('NODE_ENV', nodeEnv);
	vi.resetModules();
	return import('../../src/util.js');
}

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

describe('__DEV__', () => {
	it('is true in development and test', async () => {
		expect((await importUtil('development')).__DEV__).toBe(true);
		expect((await importUtil('test')).__DEV__).toBe(true);
	});

	it('is false in production', async () => {
		expect((await importUtil('production')).__DEV__).toBe(false);
	});

	it('is false without a NODE_ENV', async () => {
		expect((await importUtil('')).__DEV__).toBe(false);
	});
});

describe('logIf', () => {
	it('logs a prefixed message at the given level', () => {
		const errorMock = vi.spyOn(console, 'error').mockImplementation(() => {});
		logIf(true, 'error', 'Oops');
		expect(errorMock).toHaveBeenCalledWith('SwupA11yPlugin: Oops');
	});

	it('is silent if the condition is falsy', () => {
		const warnMock = vi.spyOn(console, 'warn');
		logIf(undefined, 'warn', 'Oops');
		expect(warnMock).not.toHaveBeenCalled();
	});
});
