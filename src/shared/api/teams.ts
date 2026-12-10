import type { ITeamSemesterProjectDto } from '../../store/workflow/types';

import { request } from './utils';

const getAuthHeaders = () => ({
	Accept: 'application/json',
	'Content-Type': 'application/json',
	Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
});

/** Витринные данные проекта команды в семестре (без контактов и счётчиков записи). */
export const getTeamSemesterProject = (teamSemesterId: number) =>
	request(`/teams/team-semesters/${teamSemesterId}/project/`, {
		method: 'GET',
		headers: getAuthHeaders(),
	}) as Promise<ITeamSemesterProjectDto>;