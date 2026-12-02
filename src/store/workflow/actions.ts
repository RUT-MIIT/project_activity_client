import type { ITaskFormValues } from '../../pages/Workflow/types/tasks';
import type { TRootState } from '../store';
import type {
	IPutTeamBoardRequest,
	ITeamBoardResponse,
	IWorkflowReferenceResponse,
	IWorkflowTasksResponse,
} from './types';

import { createAsyncThunk } from '@reduxjs/toolkit';

import {
	createTeamSemesterTask,
	getTeamBoard,
	getTeamSemesterTasks,
	getWorkflowActivityAreas,
	getWorkflowTaskStatuses,
	putTeamBoard,
} from '../../shared/api/workflow';
import { getMyGroupAction } from '../student/actions';
import { createHistoryItem } from '../../pages/Workflow/lib/tasks';
import {
	mapFormValuesToCreateTaskRequest,
	mapProjectTaskDtoToWorkflowTask,
} from './lib';

const resolveTeamSemesterId = (state: TRootState) => state.workflow.teamSemesterId;

const pickTeamSemesterId = (state: TRootState) => {
	const myTeam = state.student.group?.my_team;

	return (
		resolveTeamSemesterId(state) ??
		myTeam?.team_semester_id ??
		myTeam?.id ??
		state.student.myTeam?.id ??
		null
	);
};

const loadTeamSemesterId = (state: TRootState) => {
	const teamSemesterId = pickTeamSemesterId(state);

	if (!teamSemesterId) {
		throw new Error(
			'Не найдена запись команды в текущем семестре. Убедитесь, что команда записана на проект.'
		);
	}

	return teamSemesterId;
};

export const getTeamBoardAction = createAsyncThunk<
	ITeamBoardResponse,
	number | null | undefined
>('workflow/getTeamBoard', (semesterId) => getTeamBoard(semesterId));

export const putTeamBoardAction = createAsyncThunk<
	ITeamBoardResponse,
	IPutTeamBoardRequest
>('workflow/putTeamBoard', ({ snapshot, semesterId }) =>
	putTeamBoard(snapshot, semesterId)
);

export const getWorkflowReferenceAction = createAsyncThunk<IWorkflowReferenceResponse>(
	'workflow/getReference',
	async () => {
		const [taskStatuses, activityAreas] = await Promise.all([
			getWorkflowTaskStatuses(),
			getWorkflowActivityAreas(),
		]);

		return { taskStatuses, activityAreas };
	}
);

export const getWorkflowTasksAction = createAsyncThunk<
	IWorkflowTasksResponse,
	void,
	{ state: TRootState }
>('workflow/getTasks', async (_, { dispatch, getState }) => {
	let state = getState();

	if (!state.student.group) {
		await dispatch(getMyGroupAction()).unwrap();
		state = getState();
	}

	const teamSemesterId = loadTeamSemesterId(state);

	try {
		const payload = await getTeamSemesterTasks(teamSemesterId);
		const list = Array.isArray(payload) ? payload : [];

		return {
			teamSemesterId,
			tasks: list.map(mapProjectTaskDtoToWorkflowTask),
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : '';

		if (message.includes('404') || message.includes('не найден')) {
			return {
				teamSemesterId,
				tasks: [],
			};
		}

		throw error;
	}
});

export const createWorkflowTaskAction = createAsyncThunk(
	'workflow/createTask',
	async (values: ITaskFormValues, { dispatch, getState, rejectWithValue }) => {
		const state = getState() as TRootState;
		let teamSemesterId: number;

		try {
			if (!state.student.group) {
				await dispatch(getMyGroupAction()).unwrap();
			}

			teamSemesterId = loadTeamSemesterId(getState() as TRootState);
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось определить команду в семестре'
			);
		}

		try {
			const created = await createTeamSemesterTask(
				teamSemesterId,
				mapFormValuesToCreateTaskRequest(values)
			);

			return {
				teamSemesterId,
				task: {
					...mapProjectTaskDtoToWorkflowTask(created),
					history: [createHistoryItem('Задача создана', 1)],
				},
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось создать задачу'
			);
		}
	}
);
