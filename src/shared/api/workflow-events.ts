import type {
	ICreateWorkflowEventPayload,
	IGetTeamSemesterEventsQuery,
	IGetWorkflowEventsQuery,
	IUpdateWorkflowEventPayload,
	IWorkflowEventDetailDto,
	IWorkflowEventListItemDto,
	IWorkflowEventTypeDto,
	TWorkflowEventApiStatus,
	TWorkflowEventDateType,
	TWorkflowEventFormat,
} from '../../store/workflow-events/types';

import { request, requestBlob } from './utils';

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

export const getTeamSemesterWorkflowEvents = (
	teamSemesterId: number,
	params?: IGetTeamSemesterEventsQuery
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/events/${buildWorkflowEventsQuery(params)}`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IWorkflowEventListItemDto[]>;

export const getWorkflowEventDetail = (eventId: number) =>
	request(`/workflow/events/${eventId}/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowEventDetailDto>;

export const downloadWorkflowEventFile = (
	eventId: number,
	options?: { inline?: boolean }
) => {
	const query = options?.inline ? '?inline=1' : '';

	return requestBlob(`/workflow/events/${eventId}/file/download/${query}`, {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
		},
	});
};

export const getWorkflowEventTypes = () =>
	request('/workflow/event-types/?creatable=true', {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowEventTypeDto[]>;

const appendIdList = (formData: FormData, key: string, ids: number[]) => {
	formData.append(key, JSON.stringify(ids));
};

export const createWorkflowEvent = (payload: ICreateWorkflowEventPayload) => {
	if (payload.file) {
		const formData = new FormData();

		formData.append('title', payload.title);
		formData.append('event_type_id', String(payload.eventTypeId));
		formData.append('date_type', payload.dateType);
		formData.append('format', payload.format);
		appendIdList(formData, 'study_group_ids', payload.studyGroupIds);
		appendIdList(formData, 'team_semester_ids', payload.teamSemesterIds);

		if (payload.dateType === 'datetime' && payload.startsAt) {
			formData.append('starts_at', payload.startsAt);
		}

		if (payload.dateType === 'date_range') {
			if (payload.startDate) {
				formData.append('start_date', payload.startDate);
			}

			if (payload.endDate) {
				formData.append('end_date', payload.endDate);
			}
		}

		if (payload.location) {
			formData.append('location', payload.location);
		}

		if (payload.description) {
			formData.append('description', payload.description);
		}

		formData.append('file', payload.file);
		formData.append('file_title', payload.file.name);

		return request('/workflow/events/', {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
			},
			body: formData,
		});
	}

	return request('/workflow/events/', {
		method: 'POST',
		headers: getAuthHeaders(),
		body: JSON.stringify({
			title: payload.title,
			event_type_id: payload.eventTypeId,
			date_type: payload.dateType,
			format: payload.format,
			study_group_ids: payload.studyGroupIds,
			team_semester_ids: payload.teamSemesterIds,
			...(payload.dateType === 'datetime'
				? { starts_at: payload.startsAt }
				: {
						start_date: payload.startDate,
						end_date: payload.endDate,
					}),
			...(payload.location ? { location: payload.location } : {}),
			...(payload.description ? { description: payload.description } : {}),
		}),
	});
};

type IUpdateWorkflowEventBody = {
	title?: string;
	event_type_id?: number;
	date_type?: TWorkflowEventDateType;
	format?: TWorkflowEventFormat;
	study_group_ids?: number[];
	team_semester_ids?: number[];
	starts_at?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	location?: string;
	description?: string;
	status?: TWorkflowEventApiStatus;
	remove_file?: boolean;
};

const buildUpdateWorkflowEventBody = (
	payload: Omit<IUpdateWorkflowEventPayload, 'eventId' | 'file'>
): IUpdateWorkflowEventBody => ({
	title: payload.title,
	event_type_id: payload.eventTypeId,
	date_type: payload.dateType,
	format: payload.format,
	study_group_ids: payload.studyGroupIds,
	team_semester_ids: payload.teamSemesterIds,
	...(payload.dateType === 'datetime'
		? { starts_at: payload.startsAt }
		: {
				start_date: payload.startDate,
				end_date: payload.endDate,
			}),
	location: payload.location,
	description: payload.description,
	...(payload.status ? { status: payload.status } : {}),
	...(payload.removeFile ? { remove_file: true } : {}),
});

export const updateWorkflowEvent = (payload: IUpdateWorkflowEventPayload) => {
	const { eventId, file, ...rest } = payload;

	if (file) {
		const formData = new FormData();
		const body = buildUpdateWorkflowEventBody(rest);

		Object.entries(body).forEach(([key, value]) => {
			if (value === undefined || value === null) {
				return;
			}

			if (key === 'study_group_ids' || key === 'team_semester_ids') {
				formData.append(key, JSON.stringify(value));

				return;
			}

			formData.append(key, String(value));
		});

		formData.append('file', file);
		formData.append('file_title', file.name);

		return request(`/workflow/events/${eventId}/`, {
			method: 'PATCH',
			headers: {
				Accept: 'application/json',
				Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
			},
			body: formData,
		});
	}

	return request(`/workflow/events/${eventId}/`, {
		method: 'PATCH',
		headers: getAuthHeaders(),
		body: JSON.stringify(buildUpdateWorkflowEventBody(rest)),
	});
};

export const patchWorkflowEventStatus = (
	eventId: number,
	status: TWorkflowEventApiStatus
) =>
	request(`/workflow/events/${eventId}/`, {
		method: 'PATCH',
		headers: getAuthHeaders(),
		body: JSON.stringify({ status }),
	});