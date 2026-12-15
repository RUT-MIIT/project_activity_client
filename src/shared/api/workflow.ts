import type { Snapshot } from '@quickdrawjs/react';

import type {
	ICreateProjectTaskRequest,
	IProjectTaskDashboardProgressDto,
	IProjectTaskDashboardTaskDto,
	IProjectTaskBoardDto,
	IProjectTaskDashboardDto,
	IProjectTaskCommentDto,
	IProjectTaskDto,
	ICreateProjectTaskSubtaskRequest,
	IProjectTaskArtifactDto,
	IProjectTeamArtifactDto,
	ICreateProjectTaskArtifactLinkRequest,
	IProjectTaskHistoryPageDto,
	ITeamActivityPageDto,
	IProjectTaskSubtaskDto,
	IUpdateProjectTaskSubtaskRequest,
	IUpdateProjectTaskRequest,
	IWorkflowActivityAreaDto,
	IWorkflowTaskStatusDto,
	IWorkflowTeamInfoDto,
	IWorkflowMemberInfoDto,
} from '../../store/workflow/types';

import { API_URL } from '../config';
import { request, requestBlob } from './utils';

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

export const getTeamSemesterInfo = (teamSemesterId: number) =>
	request(`/workflow/team-semesters/${teamSemesterId}/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowTeamInfoDto>;

export const getTeamSemesterBoard = (teamSemesterId: number) =>
	request(`/workflow/team-semesters/${teamSemesterId}/board/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IProjectTaskBoardDto>;

export const getTeamSemesterDashboard = (teamSemesterId: number) =>
	request(`/workflow/team-semesters/${teamSemesterId}/dashboard/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IProjectTaskDashboardDto>;

export const getTeamSemesterMemberInfo = (
	teamSemesterId: number,
	userId: number
) =>
	request(`/workflow/team-semesters/${teamSemesterId}/members/${userId}/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IWorkflowMemberInfoDto>;

export const getTeamSemesterArtifacts = (
	teamSemesterId: number,
	type?: 'file' | 'link'
) => {
	const query =
		type === 'file' || type === 'link'
			? `?type=${encodeURIComponent(type)}`
			: '';

	return request(
		`/workflow/team-semesters/${teamSemesterId}/artifacts/${query}`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTeamArtifactDto[]>;
};

export const getTeamSemesterRecentArtifacts = (
	teamSemesterId: number,
	options?: { limit?: number; type?: 'file' | 'link' }
) => {
	const params = new URLSearchParams();

	if (options?.limit != null) {
		params.set('limit', String(options.limit));
	}

	if (options?.type === 'file' || options?.type === 'link') {
		params.set('type', options.type);
	}

	const query = params.toString() ? `?${params.toString()}` : '';

	return request(
		`/workflow/team-semesters/${teamSemesterId}/artifacts/recent/${query}`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTeamArtifactDto[]>;
};

export const getTeamSemesterTask = (teamSemesterId: number, taskId: number) =>
	request(`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IProjectTaskDto>;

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
	request(`/workflow/team-semesters/${teamSemesterId}/tasks/`, {
		method: 'POST',
		headers: getAuthHeaders(),
		body: JSON.stringify(body),
	}) as Promise<IProjectTaskDto>;

export const getTeamSemesterTaskComments = (
	teamSemesterId: number,
	taskId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/comments/`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTaskCommentDto[]>;

export const createTeamSemesterTaskComment = (
	teamSemesterId: number,
	taskId: number,
	text: string
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/comments/`,
		{
			method: 'POST',
			headers: getAuthHeaders(),
			body: JSON.stringify({ text }),
		}
	) as Promise<IProjectTaskCommentDto>;

export const patchTeamSemesterTaskComment = (
	teamSemesterId: number,
	taskId: number,
	commentId: number,
	text: string
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/comments/${commentId}/`,
		{
			method: 'PATCH',
			headers: getAuthHeaders(),
			body: JSON.stringify({ text }),
		}
	) as Promise<IProjectTaskCommentDto>;

export const deleteTeamSemesterTaskComment = (
	teamSemesterId: number,
	taskId: number,
	commentId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/comments/${commentId}/`,
		{
			method: 'DELETE',
			headers: getAuthHeaders(),
		}
	) as Promise<null>;

export const patchTeamSemesterTask = (
	teamSemesterId: number,
	taskId: number,
	body: IUpdateProjectTaskRequest
) =>
	request(`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/`, {
		method: 'PATCH',
		headers: getAuthHeaders(),
		body: JSON.stringify(body),
	}) as Promise<IProjectTaskDto>;

export const getTeamSemesterTaskSubtasks = (
	teamSemesterId: number,
	taskId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/subtasks/`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTaskSubtaskDto[]>;

export const createTeamSemesterTaskSubtask = (
	teamSemesterId: number,
	taskId: number,
	body: ICreateProjectTaskSubtaskRequest
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/subtasks/`,
		{
			method: 'POST',
			headers: getAuthHeaders(),
			body: JSON.stringify(body),
		}
	) as Promise<IProjectTaskSubtaskDto>;

export const patchTeamSemesterTaskSubtask = (
	teamSemesterId: number,
	taskId: number,
	subtaskId: number,
	body: IUpdateProjectTaskSubtaskRequest
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/subtasks/${subtaskId}/`,
		{
			method: 'PATCH',
			headers: getAuthHeaders(),
			body: JSON.stringify(body),
		}
	) as Promise<IProjectTaskSubtaskDto>;

export const deleteTeamSemesterTaskSubtask = (
	teamSemesterId: number,
	taskId: number,
	subtaskId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/subtasks/${subtaskId}/`,
		{
			method: 'DELETE',
			headers: getAuthHeaders(),
		}
	) as Promise<null>;

const resolveWorkflowPaginatedUrl = (rawUrl: string) => {
	try {
		const parsed = new URL(rawUrl, API_URL);
		const { pathname, search } = parsed;

		if (pathname.startsWith('/api')) {
			return `${pathname.slice(4)}${search}`;
		}

		return `${pathname}${search}`;
	} catch {
		return rawUrl;
	}
};

export const getTeamSemesterTaskHistory = (
	teamSemesterId: number,
	taskId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/history/`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTaskHistoryPageDto>;

export const getTeamSemesterTaskHistoryPage = (pageUrl: string) =>
	request(resolveWorkflowPaginatedUrl(pageUrl), {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IProjectTaskHistoryPageDto>;

export type TTeamActivityQuery = {
	cursor?: string;
	page_size?: number;
	actor_id?: number;
	kind?: ITeamActivityPageDto['results'][number]['kind'];
};

export const getTeamSemesterActivity = (
	teamSemesterId: number,
	options?: TTeamActivityQuery
) => {
	const params = new URLSearchParams();

	if (options?.cursor) {
		params.set('cursor', options.cursor);
	}

	if (options?.page_size != null) {
		params.set('page_size', String(options.page_size));
	}

	if (options?.actor_id != null) {
		params.set('actor_id', String(options.actor_id));
	}

	if (options?.kind) {
		params.set('kind', options.kind);
	}

	const query = params.toString() ? `?${params.toString()}` : '';

	return request(
		`/workflow/team-semesters/${teamSemesterId}/activity/${query}`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<ITeamActivityPageDto>;
};

export const getTeamSemesterActivityPage = (pageUrl: string) =>
	request(resolveWorkflowPaginatedUrl(pageUrl), {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<ITeamActivityPageDto>;

export const getTeamSemesterTaskArtifacts = (
	teamSemesterId: number,
	taskId: number
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/artifacts/`,
		{
			method: 'GET',
			headers: getAuthHeaders(),
		}
	) as Promise<IProjectTaskArtifactDto[]>;

export const createTeamSemesterTaskArtifactLink = (
	teamSemesterId: number,
	taskId: number,
	body: ICreateProjectTaskArtifactLinkRequest
) =>
	request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/artifacts/`,
		{
			method: 'POST',
			headers: getAuthHeaders(),
			body: JSON.stringify(body),
		}
	) as Promise<IProjectTaskArtifactDto>;

export const createTeamSemesterTaskArtifactFile = (
	teamSemesterId: number,
	taskId: number,
	title: string,
	file: File
) => {
	const formData = new FormData();

	formData.append('type', 'file');
	formData.append('title', title.trim());
	formData.append('file', file);

	return request(
		`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/artifacts/`,
		{
			method: 'POST',
			headers: {
				Accept: 'application/json',
				Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
			},
			body: formData,
		}
	) as Promise<IProjectTaskArtifactDto>;
};

export const downloadTeamSemesterTaskArtifact = (
	teamSemesterId: number,
	taskId: number,
	artifactId: number,
	options?: { inline?: boolean }
) => {
	const downloadPath = `/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/artifacts/${artifactId}/download/`;
	const endpoint = options?.inline ? `${downloadPath}?inline=1` : downloadPath;

	return requestBlob(endpoint, {
		method: 'GET',
		headers: {
			Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
		},
	});
};

export const patchTeamSemesterTaskStage = (
	teamSemesterId: number,
	taskId: number,
	stageId: number
) =>
	request(`/workflow/team-semesters/${teamSemesterId}/tasks/${taskId}/stage/`, {
		method: 'PATCH',
		headers: getAuthHeaders(),
		body: JSON.stringify({ stage_id: stageId }),
	}) as Promise<IProjectTaskDto>;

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

export interface IMentorTeamTasksStatsDto {
	total_tasks: number;
	completed_tasks: number;
	in_review_tasks: number;
	progress_percent: number;
}

export interface IMentorTeamDto {
	id: number;
	team_id: number;
	name: string;
	status: string;
	has_project: boolean;
	study_group: { id: number; name: string } | null;
	project: { id: number; title: string } | null;
	members: { id: number; full_name: string; role: string }[];
	tasks_stats: IMentorTeamTasksStatsDto;
}

export interface IStudentWorkflowSummaryDto {
	semester: { id: number; code: string; name: string } | null;
	team: {
		id: number;
		team_id: number;
		name: string;
		status: string;
		is_captain: boolean;
		has_project: boolean;
		project: {
			id: number;
			title: string;
			image_url?: string | null;
		} | null;
		members: { id: number; full_name: string; role: string }[];
	} | null;
	team_progress: IProjectTaskDashboardProgressDto;
	my_progress: IProjectTaskDashboardProgressDto;
	my_tasks: IProjectTaskDashboardTaskDto[];
}

export const getStudentWorkflowSummary = (
	semesterId: 'actual' | 'next' | number = 'actual'
) =>
	request(`/workflow/student/summary/?semester_id=${semesterId}`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IStudentWorkflowSummaryDto>;

export const getMentorTeams = (
	semesterId: 'actual' | 'next' | number = 'actual'
) =>
	request(`/workflow/mentor/teams/?semester_id=${semesterId}`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<IMentorTeamDto[]>;

export const getBoardWebSocketUrl = (teamId: number) => {
	const apiUrl = new URL(API_URL);
	const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
	const token = encodeURIComponent(localStorage.getItem('accessToken') || '');

	return `${protocol}//${apiUrl.host}/ws/teams/${teamId}/board/?token=${token}&sync=2`;
};
