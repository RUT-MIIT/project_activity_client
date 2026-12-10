import { API_URL } from '../config';

const normalizeErrorToString = (data: any): string => {
	if (!data) return 'Произошла ошибка';

	if (typeof data === 'string') {
		if (data.includes('<!doctype html>') || data.includes('<h1>Not Found</h1>')) {
			return 'Ресурс не найден на сервере (404).';
		}

		return data;
	}

	if (data.errors && typeof data.errors === 'object') {
		const text = Object.entries(data.errors)
			.map(([field, msg]) => `${field}: ${msg}`)
			.join('\n');

		if (text) return text;
	}

	if (typeof data === 'object') {
		const fieldMessages = Object.entries(data)
			.filter(
				([key]) =>
					key !== 'message' && key !== 'error' && key !== 'detail' && key !== 'code'
			)
			.map(([, message]) => {
				if (Array.isArray(message)) {
					return message
						.filter((item) => typeof item === 'string')
						.join(' ');
				}

				return typeof message === 'string' ? message : '';
			})
			.filter(Boolean);

		if (fieldMessages.length > 0) {
			return fieldMessages.join(' ');
		}
	}

	return (
		data.message || data.error || data.detail || JSON.stringify(data) || 'Произошла ошибка'
	);
};

const checkResponse = async (res: Response) => {
	if (res.status === 204) {
		return null;
	}

	const raw = await res.text();
	let data: any = raw;

	if (raw) {
		try {
			data = JSON.parse(raw);
		} catch {
			data = raw;
		}
	} else {
		data = null;
	}

	if (res.ok) {
		return data;
	}

	throw new Error(normalizeErrorToString(data));
};

export const request = (endpoint: string, options: RequestInit) => {
	return fetch(`${API_URL}${endpoint}`, options).then(checkResponse);
};

export const requestBlob = async (endpoint: string, options: RequestInit) => {
	const res = await fetch(`${API_URL}${endpoint}`, options);

	if (!res.ok) {
		await checkResponse(res);
	}

	return res.blob();
};
