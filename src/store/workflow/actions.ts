import type {
	ITaskFormValues,
	IWorkflowTask,
} from '../../pages/Workflow/types/tasks';
import type { TRootState } from '../store';
import type {
	IPutTeamBoardRequest,
	ITeamBoardResponse,
	IWorkflowReferenceResponse,
	IWorkflowDashboardResponse,
	IWorkflowTasksResponse,
	IWorkflowTeamArtifact,
	IWorkflowTeamInfo,
	IWorkflowTeamProject,
	IWorkflowMemberInfo,
} from './types';

import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

import {
	createTeamSemesterTask,
	createTeamSemesterTaskArtifactFile,
	createTeamSemesterTaskArtifactLink,
	createTeamSemesterTaskComment,
	createTeamSemesterTaskSubtask,
	downloadTeamSemesterTaskArtifact,
	deleteTeamSemesterTaskComment,
	deleteTeamSemesterTaskSubtask,
	getTeamBoard,
	getTeamSemesterBoard,
	getTeamSemesterArtifacts,
	getTeamSemesterActivity,
	getTeamSemesterActivityPage,
	getTeamSemesterRecentArtifacts,
	getTeamSemesterDashboard,
	getTeamSemesterInfo,
	getTeamSemesterMemberInfo,
	getTeamSemesterTask,
	getTeamSemesterTaskArtifacts,
	getTeamSemesterTaskComments,
	getTeamSemesterTaskHistory,
	getTeamSemesterTaskHistoryPage,
	getTeamSemesterTaskSubtasks,
	getWorkflowActivityAreas,
	getWorkflowTaskStatuses,
	patchTeamSemesterTask,
	patchTeamSemesterTaskComment,
	patchTeamSemesterTaskSubtask,
	patchTeamSemesterTaskStage,
	putTeamBoard,
} from '../../shared/api/workflow';
import { getTeamSemesterProject } from '../../shared/api/teams';
import {
	mapArtifactDtoToTaskFile,
	mapArtifactDtoToTaskLink,
	mapArtifactsDtoToTaskFilesAndLinks,
	mapTeamArtifactsDto,
	validateArtifactFileInput,
	validateArtifactLinkInput,
} from '../../pages/Workflow/lib/task-artifacts';
import { pickWorkflowTaskMembers } from '../../pages/Workflow/lib/team-members';
import { getWorkflowTeamMentorIds } from '../../pages/Workflow/lib/team-info';
import {
	normalizeTaskCommentText,
	validateTaskCommentText,
} from '../../pages/Workflow/lib/task-comments';
import {
	normalizeTaskSubtaskText,
	validateTaskSubtaskText,
} from '../../pages/Workflow/lib/task-subtasks';
import { getMyGroupAction } from '../student/actions';
import { mapHistoryEventToItem } from '../../pages/Workflow/lib/task-history';
import { mapTeamActivityEventToFeedItem } from '../../pages/Workflow/lib/team-activity';
import { mapTeamSemesterProjectDto } from '../../pages/Workflow/lib/project-info';
import { mapWorkflowMemberInfoDto } from '../../pages/Workflow/lib/member-info';
import {
	mapCommentDtoToTaskComment,
	mapSubtaskDtoToTaskSubtask,
	mapFormValuesToCreateTaskRequest,
	mapProjectTaskBoard,
	mapProjectTaskDashboard,
	mapWorkflowTeamInfoDto,
	mapProjectTaskDtoToWorkflowTask,
	mapTaskEditToUpdateRequest,
	mergeProjectTaskDtoIntoWorkflowTask,
	validateTaskEditValues,
} from './lib';
import type { ITaskCommentAuthorContext, IUpdateTaskEditValues } from './lib';

const getTaskCommentAuthorContext = (
	state: TRootState
): ITaskCommentAuthorContext => ({
	members: pickWorkflowTaskMembers(
		state.workflow.teamInfo,
		state.student.group
	),
	group: state.student.group,
	mentorIds: getWorkflowTeamMentorIds(state.workflow.teamInfo),
});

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

const prepareWorkflowTeamContext = async (
	dispatch: ThunkDispatch<TRootState, unknown, UnknownAction>,
	getState: () => TRootState
) => {
	if (pickTeamSemesterId(getState())) {
		return;
	}

	if (!getState().student.group) {
		await dispatch(getMyGroupAction()).unwrap();
	}
};

export { setWorkflowTeamSemesterId } from './reducer';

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

const OVERVIEW_RECENT_ARTIFACTS_LIMIT = 5;
const OVERVIEW_TEAM_ACTIVITY_PAGE_SIZE = 8;

export const getWorkflowRecentTeamArtifactsAction = createAsyncThunk<
	IWorkflowTeamArtifact[],
	{ limit?: number; type?: 'file' | 'link' } | void,
	{ state: TRootState }
>(
	'workflow/getRecentTeamArtifacts',
	async (options, { dispatch, getState, rejectWithValue }) => {
		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			const state = getState();
			const teamSemesterId = loadTeamSemesterId(state);
			const artifacts = await getTeamSemesterRecentArtifacts(teamSemesterId, {
				limit: options?.limit ?? OVERVIEW_RECENT_ARTIFACTS_LIMIT,
				type: options?.type,
			});

			return mapTeamArtifactsDto(artifacts);
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить последние материалы'
			);
		}
	}
);

export const getWorkflowTeamArtifactsAction = createAsyncThunk<
	IWorkflowTeamArtifact[],
	void,
	{ state: TRootState }
>(
	'workflow/getTeamArtifacts',
	async (_, { dispatch, getState, rejectWithValue }) => {
		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			const state = getState();
			const teamSemesterId = loadTeamSemesterId(state);
			const artifacts = await getTeamSemesterArtifacts(teamSemesterId);

			return mapTeamArtifactsDto(artifacts);
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить материалы команды'
			);
		}
	}
);

export const getWorkflowTeamActivityAction = createAsyncThunk<
	{ items: ReturnType<typeof mapTeamActivityEventToFeedItem>[]; next: string | null },
	{ pageSize?: number; append?: boolean; cursor?: string } | void,
	{ state: TRootState }
>(
	'workflow/getTeamActivity',
	async (options, { dispatch, getState, rejectWithValue }) => {
		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			const state = getState();
			const teamSemesterId = loadTeamSemesterId(state);
			const page = options?.cursor
				? await getTeamSemesterActivityPage(options.cursor)
				: await getTeamSemesterActivity(teamSemesterId, {
						page_size:
							options?.pageSize ?? OVERVIEW_TEAM_ACTIVITY_PAGE_SIZE,
					});

			return {
				items: page.results.map(mapTeamActivityEventToFeedItem),
				next: page.next,
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить активность команды'
			);
		}
	}
);

export const getWorkflowMemberInfoAction = createAsyncThunk<
	IWorkflowMemberInfo,
	number,
	{ state: TRootState }
>(
	'workflow/getMemberInfo',
	async (memberId, { dispatch, getState, rejectWithValue }) => {
		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			const state = getState();
			const teamSemesterId = loadTeamSemesterId(state);
			const info = await getTeamSemesterMemberInfo(teamSemesterId, memberId);

			return mapWorkflowMemberInfoDto(info);
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить данные участника'
			);
		}
	}
);

export const getWorkflowTeamProjectAction = createAsyncThunk<
	IWorkflowTeamProject,
	void,
	{ state: TRootState }
>(
	'workflow/getTeamProject',
	async (_, { dispatch, getState, rejectWithValue }) => {
		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			const state = getState();
			const teamSemesterId = loadTeamSemesterId(state);
			const project = await getTeamSemesterProject(teamSemesterId);

			return mapTeamSemesterProjectDto(project);
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить данные проекта'
			);
		}
	}
);

export const getWorkflowTeamInfoAction = createAsyncThunk<
	IWorkflowTeamInfo,
	void,
	{ state: TRootState }
>('workflow/getTeamInfo', async (_, { dispatch, getState, rejectWithValue }) => {
	try {
		await prepareWorkflowTeamContext(dispatch, getState);
		const state = getState();
		const teamSemesterId = loadTeamSemesterId(state);
		const info = await getTeamSemesterInfo(teamSemesterId);

		return mapWorkflowTeamInfoDto(info);
	} catch (error) {
		return rejectWithValue(
			error instanceof Error ? error.message : 'Не удалось загрузить данные команды'
		);
	}
});

export const getWorkflowDashboardAction = createAsyncThunk<
	IWorkflowDashboardResponse,
	void,
	{ state: TRootState }
>('workflow/getDashboard', async (_, { dispatch, getState, rejectWithValue }) => {
	try {
		await prepareWorkflowTeamContext(dispatch, getState);
		const state = getState();
		const teamSemesterId = loadTeamSemesterId(state);
		const dashboard = await getTeamSemesterDashboard(teamSemesterId);

		return mapProjectTaskDashboard(dashboard);
	} catch (error) {
		return rejectWithValue(
			error instanceof Error ? error.message : 'Не удалось загрузить обзор'
		);
	}
});

export const getWorkflowTasksAction = createAsyncThunk<
	IWorkflowTasksResponse,
	void,
	{ state: TRootState }
>('workflow/getTasks', async (_, { dispatch, getState }) => {
	await prepareWorkflowTeamContext(dispatch, getState);
	const teamSemesterId = loadTeamSemesterId(getState());
	const board = await getTeamSemesterBoard(teamSemesterId);

	return mapProjectTaskBoard(board);
});

export const getWorkflowTaskDetailAction = createAsyncThunk<
	IWorkflowTasksResponse['tasks'][number],
	number,
	{ state: TRootState }
>('workflow/getTaskDetail', async (taskId, { getState }) => {
	const teamSemesterId = loadTeamSemesterId(getState());
	const task = await getTeamSemesterTask(teamSemesterId, taskId);

	return mapProjectTaskDtoToWorkflowTask(task);
});

export type ICreateWorkflowTaskPayload = {
	teamSemesterId: number;
	task: IWorkflowTask;
};

export const createWorkflowTaskAction = createAsyncThunk<
	ICreateWorkflowTaskPayload,
	ITaskFormValues,
	{ state: TRootState }
>(
	'workflow/createTask',
	async (values, { dispatch, getState, rejectWithValue }) => {
		let teamSemesterId: number;

		try {
			await prepareWorkflowTeamContext(dispatch, getState);
			teamSemesterId = loadTeamSemesterId(getState());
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
					history: [],
				},
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось создать задачу'
			);
		}
	}
);

export const updateWorkflowTaskStageAction = createAsyncThunk(
	'workflow/updateTaskStage',
	async (
		payload: { taskId: number; stageId: number },
		{ getState, rejectWithValue }
	) => {
		const state = getState() as TRootState;
		const existing = [...state.workflow.tasks, ...state.workflow.outOfSetTasks].find(
			(task) => task.id === payload.taskId
		);

		if (!existing) {
			return rejectWithValue('Задача не найдена');
		}

		if (existing.isRequired) {
			return rejectWithValue('Обязательную задачу нельзя переносить между этапами');
		}

		if (existing.stageId === payload.stageId) {
			return { task: existing };
		}

		const stageIds = new Set(state.workflow.stages.map((stage) => stage.id));

		if (!stageIds.has(payload.stageId)) {
			return rejectWithValue('Этап не входит в действующий набор команды');
		}

		try {
			const teamSemesterId = loadTeamSemesterId(state);
			const updated = await patchTeamSemesterTaskStage(
				teamSemesterId,
				payload.taskId,
				payload.stageId
			);

			const latestState = getState() as TRootState;
			const latest =
				[
					...latestState.workflow.tasks,
					...latestState.workflow.outOfSetTasks,
				].find((task) => task.id === payload.taskId) ?? existing;

			return {
				task: mergeProjectTaskDtoIntoWorkflowTask(latest, updated),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось перенести задачу'
			);
		}
	}
);

export const updateWorkflowTaskAction = createAsyncThunk(
	'workflow/updateTask',
	async (
		payload: { taskId: number; values: IUpdateTaskEditValues },
		{ getState, rejectWithValue }
	) => {
		const state = getState() as TRootState;
		const existing = [...state.workflow.tasks, ...state.workflow.outOfSetTasks].find(
			(task) => task.id === payload.taskId
		);

		if (!existing) {
			return rejectWithValue('Задача не найдена');
		}

		const validationError = validateTaskEditValues(existing, payload.values);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		try {
			const teamSemesterId = loadTeamSemesterId(state);
			const updated = await patchTeamSemesterTask(
				teamSemesterId,
				payload.taskId,
				mapTaskEditToUpdateRequest(existing, payload.values)
			);

			const latestState = getState() as TRootState;
			const latest =
				[
					...latestState.workflow.tasks,
					...latestState.workflow.outOfSetTasks,
				].find((task) => task.id === payload.taskId) ?? existing;

			return {
				task: mergeProjectTaskDtoIntoWorkflowTask(latest, updated),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось сохранить задачу'
			);
		}
	}
);

export const getWorkflowTaskArtifactsAction = createAsyncThunk(
	'workflow/getTaskArtifacts',
	async (taskId: number, { getState, rejectWithValue }) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const artifacts = await getTeamSemesterTaskArtifacts(teamSemesterId, taskId);

			return {
				taskId,
				...mapArtifactsDtoToTaskFilesAndLinks(artifacts),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось загрузить артефакты'
			);
		}
	}
);

export const createWorkflowTaskArtifactLinkAction = createAsyncThunk(
	'workflow/createTaskArtifactLink',
	async (
		payload: { taskId: number; title: string; url: string },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateArtifactLinkInput(
			payload.title,
			payload.url
		);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const created = await createTeamSemesterTaskArtifactLink(
				teamSemesterId,
				payload.taskId,
				{
					type: 'link',
					title: payload.title.trim(),
					url: payload.url.trim(),
				}
			);

			return {
				taskId: payload.taskId,
				link: mapArtifactDtoToTaskLink(created),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось добавить ссылку'
			);
		}
	}
);

export const createWorkflowTaskArtifactFileAction = createAsyncThunk(
	'workflow/createTaskArtifactFile',
	async (
		payload: { taskId: number; title: string; file: File },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateArtifactFileInput(
			payload.title,
			payload.file
		);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const created = await createTeamSemesterTaskArtifactFile(
				teamSemesterId,
				payload.taskId,
				payload.title,
				payload.file
			);

			return {
				taskId: payload.taskId,
				file: mapArtifactDtoToTaskFile(created),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось загрузить файл'
			);
		}
	}
);

export const downloadWorkflowTaskArtifactAction = createAsyncThunk(
	'workflow/downloadTaskArtifact',
	async (
		payload: {
			taskId: number;
			artifactId: number;
			fileName: string;
			inline?: boolean;
		},
		{ getState, rejectWithValue }
	) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const blob = await downloadTeamSemesterTaskArtifact(
				teamSemesterId,
				payload.taskId,
				payload.artifactId,
				{ inline: payload.inline }
			);

			return {
				blob,
				fileName: payload.fileName,
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось скачать файл'
			);
		}
	}
);

export const getWorkflowTaskCommentsAction = createAsyncThunk(
	'workflow/getTaskComments',
	async (taskId: number, { getState, rejectWithValue }) => {
		try {
			const state = getState() as TRootState;
			const teamSemesterId = loadTeamSemesterId(state);
			const comments = await getTeamSemesterTaskComments(teamSemesterId, taskId);
			const commentAuthorContext = getTaskCommentAuthorContext(state);

			return {
				taskId,
				comments: comments.map((dto) =>
					mapCommentDtoToTaskComment(dto, commentAuthorContext)
				),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить комментарии'
			);
		}
	}
);

export const createWorkflowTaskCommentAction = createAsyncThunk(
	'workflow/createTaskComment',
	async (
		payload: { taskId: number; text: string },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateTaskCommentText(payload.text);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		const text = normalizeTaskCommentText(payload.text);

		try {
			const state = getState() as TRootState;
			const teamSemesterId = loadTeamSemesterId(state);
			const created = await createTeamSemesterTaskComment(
				teamSemesterId,
				payload.taskId,
				text
			);
			return {
				taskId: payload.taskId,
				comment: mapCommentDtoToTaskComment(
					created,
					getTaskCommentAuthorContext(state)
				),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось добавить комментарий'
			);
		}
	}
);

export const updateWorkflowTaskCommentAction = createAsyncThunk(
	'workflow/updateTaskComment',
	async (
		payload: { taskId: number; commentId: number; text: string },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateTaskCommentText(payload.text);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		const text = normalizeTaskCommentText(payload.text);

		try {
			const state = getState() as TRootState;
			const teamSemesterId = loadTeamSemesterId(state);
			const updated = await patchTeamSemesterTaskComment(
				teamSemesterId,
				payload.taskId,
				payload.commentId,
				text
			);
			return {
				taskId: payload.taskId,
				comment: mapCommentDtoToTaskComment(
					updated,
					getTaskCommentAuthorContext(state)
				),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось сохранить комментарий'
			);
		}
	}
);

export const getWorkflowTaskSubtasksAction = createAsyncThunk(
	'workflow/getTaskSubtasks',
	async (taskId: number, { getState, rejectWithValue }) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const subtasks = await getTeamSemesterTaskSubtasks(teamSemesterId, taskId);

			return {
				taskId,
				subtasks: subtasks.map(mapSubtaskDtoToTaskSubtask),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось загрузить подзадачи'
			);
		}
	}
);

export const createWorkflowTaskSubtaskAction = createAsyncThunk(
	'workflow/createTaskSubtask',
	async (
		payload: { taskId: number; text: string },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateTaskSubtaskText(payload.text);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		const text = normalizeTaskSubtaskText(payload.text);

		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const created = await createTeamSemesterTaskSubtask(
				teamSemesterId,
				payload.taskId,
				{
					text,
					assignee_ids: [],
					activity_area_ids: [],
				}
			);

			return {
				taskId: payload.taskId,
				subtask: mapSubtaskDtoToTaskSubtask(created),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось добавить подзадачу'
			);
		}
	}
);

export const toggleWorkflowTaskSubtaskAction = createAsyncThunk(
	'workflow/toggleTaskSubtask',
	async (
		payload: { taskId: number; subtaskId: number; isCompleted: boolean },
		{ getState, rejectWithValue }
	) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const updated = await patchTeamSemesterTaskSubtask(
				teamSemesterId,
				payload.taskId,
				payload.subtaskId,
				{ isCompleted: payload.isCompleted }
			);

			return {
				taskId: payload.taskId,
				subtask: mapSubtaskDtoToTaskSubtask(updated),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось обновить подзадачу'
			);
		}
	}
);

export const updateWorkflowTaskSubtaskAction = createAsyncThunk(
	'workflow/updateTaskSubtask',
	async (
		payload: { taskId: number; subtaskId: number; text: string },
		{ getState, rejectWithValue }
	) => {
		const validationError = validateTaskSubtaskText(payload.text);

		if (validationError) {
			return rejectWithValue(validationError);
		}

		const text = normalizeTaskSubtaskText(payload.text);

		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const updated = await patchTeamSemesterTaskSubtask(
				teamSemesterId,
				payload.taskId,
				payload.subtaskId,
				{ text }
			);

			return {
				taskId: payload.taskId,
				subtask: mapSubtaskDtoToTaskSubtask(updated),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось сохранить подзадачу'
			);
		}
	}
);

export const deleteWorkflowTaskSubtaskAction = createAsyncThunk(
	'workflow/deleteTaskSubtask',
	async (
		payload: { taskId: number; subtaskId: number },
		{ getState, rejectWithValue }
	) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			await deleteTeamSemesterTaskSubtask(
				teamSemesterId,
				payload.taskId,
				payload.subtaskId
			);

			return payload;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось удалить подзадачу'
			);
		}
	}
);

const mapHistoryPage = (page: Awaited<ReturnType<typeof getTeamSemesterTaskHistory>>) => ({
	history: page.results.map(mapHistoryEventToItem),
	next: page.next,
	previous: page.previous,
});

export const getWorkflowTaskHistoryAction = createAsyncThunk(
	'workflow/getTaskHistory',
	async (taskId: number, { getState, rejectWithValue }) => {
		try {
			const teamSemesterId = loadTeamSemesterId(getState() as TRootState);
			const page = await getTeamSemesterTaskHistory(teamSemesterId, taskId);

			return {
				taskId,
				...mapHistoryPage(page),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось загрузить историю'
			);
		}
	}
);

export const loadMoreWorkflowTaskHistoryAction = createAsyncThunk(
	'workflow/loadMoreTaskHistory',
	async (
		payload: { taskId: number; pageUrl: string },
		{ rejectWithValue }
	) => {
		try {
			const page = await getTeamSemesterTaskHistoryPage(payload.pageUrl);

			return {
				taskId: payload.taskId,
				...mapHistoryPage(page),
			};
		} catch (error) {
			return rejectWithValue(
				error instanceof Error
					? error.message
					: 'Не удалось загрузить историю'
			);
		}
	}
);

export const deleteWorkflowTaskCommentAction = createAsyncThunk(
	'workflow/deleteTaskComment',
	async (
		payload: { taskId: number; commentId: number },
		{ getState, rejectWithValue }
	) => {
		try {
			const state = getState() as TRootState;
			const teamSemesterId = loadTeamSemesterId(state);
			await deleteTeamSemesterTaskComment(
				teamSemesterId,
				payload.taskId,
				payload.commentId
			);

			return payload;
		} catch (error) {
			return rejectWithValue(
				error instanceof Error ? error.message : 'Не удалось удалить комментарий'
			);
		}
	}
);
