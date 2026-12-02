import { request } from './utils';

interface IGenerateImageResponse {
	image: string;
}

export interface IAiUsageModel {
	name: string;
	requests: number;
	neurons: number;
}

export interface IAiUsageResponse {
	date: string;
	used: number;
	limit: number;
	remaining: number;
	percent: number;
	requests: number;
	averagePerRequest: number;
	models: IAiUsageModel[];
}

const authHeaders = () => ({
	Accept: 'application/json',
	'Content-Type': 'application/json',
	Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
});

export const generateProjectImage = (prompt: string, steps = 2) => {
	return request('/generate', {
		method: 'POST',
		headers: authHeaders(),
		body: JSON.stringify({ prompt, steps }),
	}) as Promise<IGenerateImageResponse>;
};

export const getAiUsage = () => {
	return request('/usage', {
		method: 'GET',
		headers: authHeaders(),
	}) as Promise<IAiUsageResponse>;
};
