import type {
	IGetWorkflowEventsQuery,
	IWorkflowEventListItemDto,
} from '../../store/workflow-events/types';

import { request } from './utils';

const getAuthHeaders = () => ({
	Accept: 'application/json',
	'Content-Type': 'application/json',
	Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
});

const buildWorkflowEventsQuery = (params?: IGetWorkflowEventsQuery) => {
	if (!params) {
		return '';
	}

	const search = new URLSearchParams();

	Object.entries(params).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== '') {
			search.set(key, String(value));
		}
	});

	const query = search.toString();

	return query ? `?${query}` : '';
};

export const getWorkflowEvents = (params?: IGetWorkflowEventsQuery) =>
	request(`/workflow/events/${buildWorkflowEventsQuery(params)}`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowEventListItemDto[]>;