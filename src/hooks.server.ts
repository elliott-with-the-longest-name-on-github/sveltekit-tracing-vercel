import { sequence } from '@sveltejs/kit/hooks';

export const handle = sequence(
	({ event, resolve }) =>
		resolve(event),
	async ({ event, resolve }) => {
		return resolve(event);
	}
);
