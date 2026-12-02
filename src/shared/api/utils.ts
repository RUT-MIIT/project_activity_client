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

	return (
		data.message || data.error || JSON.stringify(data) || 'Произошла ошибка'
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
