import type { Snapshot } from '@quickdrawjs/react';

import type {
	ICreateProjectTaskRequest,
	IProjectTaskDto,
	IWorkflowActivityAreaDto,
	IWorkflowTaskStatusDto,
} from '../../store/workflow/types';

import { API_URL } from '../config';
import { request } from './utils';

const getAuthHeaders = () => ({
	Accept: 'application/json',
	'Content-Type': 'application/json',
	Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
});

const getBoardPath = (semesterId?: number | null) => {
	if (semesterId) {
		return `/teams/my-team/board/?semester_id=${semesterId}`;
	}

	return '/teams/my-team/board/';
};

export const getWorkflowTaskStatuses = () =>
	request('/workflow/task-statuses/', {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowTaskStatusDto[]>;

export const getWorkflowActivityAreas = () =>
	request('/workflow/activity-areas/', {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowActivityAreaDto[]>;

export const getTeamSemesterTasks = (teamSemesterId: number) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/?semester_id=actual`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTaskDto[]>;

export const createTeamSemesterTask = (
	teamSemesterId: number,
	body: ICreateProjectTaskRequest
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/?semester_id=actual`,
		{
			method: 'POST',
			headers: getAuthHeaders(),
			body: JSON.stringify(body),
		}
	) as Promise<IProjectTaskDto>;

export const getTeamBoard = (semesterId?: number | null) => {
	return request(getBoardPath(semesterId), {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<{ snapshot: Snapshot }>;
};

export const putTeamBoard = (
	snapshot: Snapshot,
	semesterId?: number | null
) => {
	return request(getBoardPath(semesterId), {
		method: 'PUT',
		headers: getAuthHeaders(),
		body: JSON.stringify({ snapshot }),
	}) as Promise<{ snapshot: Snapshot }>;
};

export const getBoardWebSocketUrl = (teamId: number) => {
	const apiUrl = new URL(API_URL);
	const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
	const token = encodeURIComponent(localStorage.getItem('accessToken') || '');

	return `${protocol}//${apiUrl.host}/ws/teams/${teamId}/board/?token=${token}&sync=2`;
};
