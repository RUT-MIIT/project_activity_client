import type {
	ITaskComment,
	ITaskHistoryItem,
	ITaskSubtask,
} from '../../pages/Workflow/types/tasks';
import type { IWorkflowStore } from './types';

import { createSlice } from '@reduxjs/toolkit';

import * as actions from './actions';

const setTaskArtifacts = (
	state: IWorkflowStore,
	taskId: number,
	files: IWorkflowStore['tasks'][number]['files'],
	links: IWorkflowStore['tasks'][number]['links']
) => {
	const artifactsCount = files.length + links.length;
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId
			? { ...task, files, links, artifactsCount }
			: task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const appendTaskArtifactLink = (
	state: IWorkflowStore,
	taskId: number,
	link: IWorkflowStore['tasks'][number]['links'][number]
) => {
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId
			? {
					...task,
					links: [link, ...task.links],
					artifactsCount:
						(task.artifactsCount ?? task.files.length + task.links.length) + 1,
				}
			: task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const appendTaskArtifactFile = (
	state: IWorkflowStore,
	taskId: number,
	file: IWorkflowStore['tasks'][number]['files'][number]
) => {
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId
			? {
					...task,
					files: [file, ...task.files],
					artifactsCount:
						(task.artifactsCount ?? task.files.length + task.links.length) + 1,
				}
			: task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const setTaskComments = (
	state: IWorkflowStore,
	taskId: number,
	comments: ITaskComment[]
) => {
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId
			? { ...task, comments, commentsCount: comments.length }
			: task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const mergeStoredWorkflowTask = (
	current: IWorkflowStore['tasks'][number],
	incoming: IWorkflowStore['tasks'][number]
): IWorkflowStore['tasks'][number] => {
	const subtasks =
		incoming.subtasks.length > 0 ? incoming.subtasks : current.subtasks;
	const subtasksCount =
		subtasks.length > 0
			? subtasks.length
			: incoming.subtasksCount ?? current.subtasksCount;
	const completedSubtasksCount =
		subtasks.length > 0
			? subtasks.filter((item) => item.isDone).length
			: incoming.completedSubtasksCount ?? current.completedSubtasksCount;

	return {
		...incoming,
		subtasks,
		subtasksCount,
		completedSubtasksCount,
		comments:
			incoming.comments.length > 0 ? incoming.comments : current.comments,
		commentsCount: incoming.commentsCount ?? current.commentsCount,
		files: incoming.files.length > 0 ? incoming.files : current.files,
		links: incoming.links.length > 0 ? incoming.links : current.links,
		artifactsCount: incoming.artifactsCount ?? current.artifactsCount,
		history:
			incoming.history.length > 0 ? incoming.history : current.history,
	};
};

const setTaskSubtasks = (
	state: IWorkflowStore,
	taskId: number,
	subtasks: ITaskSubtask[]
) => {
	const completed = subtasks.filter((item) => item.isDone).length;
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId
			? {
					...task,
					subtasks,
					subtasksCount: subtasks.length,
					completedSubtasksCount: completed,
				}
			: task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const invalidateTaskHistory = (state: IWorkflowStore, taskId: number) => {
	const patch = (task: IWorkflowStore['tasks'][number]) =>
		task.id === taskId ? { ...task, history: [] } : task;

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);

	if (state.taskHistoryForTaskId === taskId) {
		state.taskHistoryNextUrl = null;
		state.taskHistoryPreviousUrl = null;
	}
};

const setTaskHistory = (
	state: IWorkflowStore,
	taskId: number,
	history: ITaskHistoryItem[],
	options?: { append?: boolean }
) => {
	const patch = (task: IWorkflowStore['tasks'][number]) => {
		if (task.id !== taskId) {
			return task;
		}

		return {
			...task,
			history: options?.append ? [...task.history, ...history] : history,
		};
	};

	state.tasks = state.tasks.map(patch);
	state.outOfSetTasks = state.outOfSetTasks.map(patch);
};

const resetWorkflowTeamContext = (state: IWorkflowStore) => {
	state.teamInfo = null;
	state.isLoadingTeamInfo = false;
	state.teamInfoLoaded = false;
	state.teamInfoError = null;
	state.teamProject = null;
	state.isLoadingTeamProject = false;
	state.teamProjectLoaded = false;
	state.teamProjectError = null;
	state.isLoadingDashboard = false;
	state.dashboardLoaded = false;
	state.dashboardError = null;
	state.dashboardMyTasks = [];
	state.dashboardTeamProgress = {
		total_tasks: 0,
		completed_tasks: 0,
		progress_percent: 0,
	};
	state.dashboardStagesProgress = [];
	state.dashboardStageSet = null;
	state.isLoadingTasks = false;
	state.tasksLoaded = false;
	state.tasksError = null;
	state.tasks = [];
	state.stages = [];
	state.stageSet = null;
	state.outOfSetTasks = [];
	state.teamArtifacts = [];
	state.teamArtifactsLoaded = false;
	state.recentTeamArtifacts = [];
	state.recentTeamArtifactsLoaded = false;
	state.teamActivity = [];
	state.teamActivityLoaded = false;
	state.memberInfo = null;
	state.memberInfoMemberId = null;
	state.memberInfoError = null;
};

const initialState: IWorkflowStore = {
	isLoadingBoard: false,
	isSavingBoard: false,
	isLoadingReference: false,
	isLoadingTasks: false,
	isCreatingTask: false,
	isUpdatingTask: false,
	isLoadingTaskComments: false,
	isSavingTaskComment: false,
	isLoadingTaskSubtasks: false,
	isCreatingTaskSubtask: false,
	isSavingTaskSubtask: false,
	isLoadingTaskArtifacts: false,
	isSavingTaskArtifact: false,
	isLoadingTaskHistory: false,
	isLoadingMoreTaskHistory: false,
	taskHistoryNextUrl: null,
	taskHistoryPreviousUrl: null,
	taskHistoryForTaskId: null,
	taskCommentsError: null,
	taskSubtasksError: null,
	taskHistoryError: null,
	taskStatuses: [],
	activityAreas: [],
	tasks: [],
	stages: [],
	stageSet: null,
	outOfSetTasks: [],
	teamSemesterId: null,
	tasksLoaded: false,
	tasksError: null,
	isLoadingDashboard: false,
	dashboardLoaded: false,
	dashboardError: null,
	dashboardMyTasks: [],
	dashboardTeamProgress: {
		total_tasks: 0,
		completed_tasks: 0,
		progress_percent: 0,
	},
	dashboardStagesProgress: [],
	dashboardStageSet: null,
	teamArtifacts: [],
	isLoadingTeamArtifacts: false,
	teamArtifactsLoaded: false,
	teamArtifactsError: null,
	recentTeamArtifacts: [],
	isLoadingRecentTeamArtifacts: false,
	recentTeamArtifactsLoaded: false,
	recentTeamArtifactsError: null,
	teamActivity: [],
	isLoadingTeamActivity: false,
	teamActivityLoaded: false,
	teamActivityError: null,
	teamActivityNextUrl: null,
	teamInfo: null,
	isLoadingTeamInfo: false,
	teamInfoLoaded: false,
	teamInfoError: null,
	teamProject: null,
	isLoadingTeamProject: false,
	teamProjectLoaded: false,
	teamProjectError: null,
	memberInfo: null,
	memberInfoMemberId: null,
	isLoadingMemberInfo: false,
	memberInfoError: null,
	error: null,
	referenceLoaded: false,
};

export const workflowSlice = createSlice({
	name: 'workflow',
	initialState,
	reducers: {
		setWorkflowTeamSemesterId: (state, action: { payload: number }) => {
			if (state.teamSemesterId === action.payload) {
				return;
			}

			state.teamSemesterId = action.payload;
			resetWorkflowTeamContext(state);
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(actions.getTeamBoardAction.pending, (state) => {
				state.isLoadingBoard = true;
				state.error = null;
			})
			.addCase(actions.getTeamBoardAction.fulfilled, (state) => {
				state.isLoadingBoard = false;
			})
			.addCase(actions.getTeamBoardAction.rejected, (state, action) => {
				state.isLoadingBoard = false;
				state.error = action.error?.message || 'Не удалось загрузить доску';
			})
			.addCase(actions.putTeamBoardAction.pending, (state) => {
				state.isSavingBoard = true;
				state.error = null;
			})
			.addCase(actions.putTeamBoardAction.fulfilled, (state) => {
				state.isSavingBoard = false;
			})
			.addCase(actions.putTeamBoardAction.rejected, (state, action) => {
				state.isSavingBoard = false;
				state.error = action.error?.message || 'Не удалось сохранить доску';
			})
			.addCase(actions.getWorkflowReferenceAction.pending, (state) => {
				state.isLoadingReference = true;
				state.error = null;
			})
			.addCase(actions.getWorkflowReferenceAction.fulfilled, (state, action) => {
				state.isLoadingReference = false;
				state.referenceLoaded = true;
				state.taskStatuses = action.payload.taskStatuses;
				state.activityAreas = action.payload.activityAreas;
			})
			.addCase(actions.getWorkflowReferenceAction.rejected, (state, action) => {
				state.isLoadingReference = false;
				state.error =
					action.error?.message ||
					'Не удалось загрузить справочники задач команды';
			})
			.addCase(actions.getWorkflowTeamInfoAction.pending, (state) => {
				state.isLoadingTeamInfo = true;
				state.teamInfoError = null;
			})
			.addCase(actions.getWorkflowTeamInfoAction.fulfilled, (state, action) => {
				state.isLoadingTeamInfo = false;
				state.teamInfoLoaded = true;
				state.teamInfo = action.payload;
				state.teamSemesterId = action.payload.id;
			})
			.addCase(actions.getWorkflowTeamInfoAction.rejected, (state, action) => {
				state.isLoadingTeamInfo = false;
				state.teamInfoLoaded = true;
				state.teamInfoError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить данные команды';
			})
			.addCase(actions.getWorkflowTeamProjectAction.pending, (state) => {
				state.isLoadingTeamProject = true;
				state.teamProjectError = null;
			})
			.addCase(actions.getWorkflowTeamProjectAction.fulfilled, (state, action) => {
				state.isLoadingTeamProject = false;
				state.teamProjectLoaded = true;
				state.teamProject = action.payload;
			})
			.addCase(actions.getWorkflowTeamProjectAction.rejected, (state, action) => {
				state.isLoadingTeamProject = false;
				state.teamProjectLoaded = true;
				state.teamProject = null;
				state.teamProjectError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить данные проекта';
			})
			.addCase(actions.getWorkflowMemberInfoAction.pending, (state, action) => {
				state.isLoadingMemberInfo = true;
				state.memberInfoError = null;
				state.memberInfoMemberId = action.meta.arg;
				state.memberInfo = null;
			})
			.addCase(actions.getWorkflowMemberInfoAction.fulfilled, (state, action) => {
				state.isLoadingMemberInfo = false;

				if (action.meta.arg === action.payload.member.id) {
					state.memberInfo = action.payload;
					state.memberInfoMemberId = action.payload.member.id;
				}
			})
			.addCase(actions.getWorkflowMemberInfoAction.rejected, (state, action) => {
				state.isLoadingMemberInfo = false;
				state.memberInfo = null;
				state.memberInfoError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить данные участника';
			})
			.addCase(actions.getWorkflowDashboardAction.pending, (state) => {
				state.isLoadingDashboard = true;
				state.dashboardError = null;
			})
			.addCase(actions.getWorkflowDashboardAction.fulfilled, (state, action) => {
				state.isLoadingDashboard = false;
				state.dashboardLoaded = true;
				state.dashboardMyTasks = action.payload.myTasks;
				state.dashboardTeamProgress = action.payload.teamProgress;
				state.dashboardStagesProgress = action.payload.stagesProgress;
				state.dashboardStageSet = action.payload.stageSet;
			})
			.addCase(actions.getWorkflowDashboardAction.rejected, (state, action) => {
				state.isLoadingDashboard = false;
				state.dashboardLoaded = true;
				state.dashboardError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить обзор';
			})
			.addCase(actions.getWorkflowTeamArtifactsAction.pending, (state) => {
				state.isLoadingTeamArtifacts = true;
				state.teamArtifactsError = null;
			})
			.addCase(
				actions.getWorkflowTeamArtifactsAction.fulfilled,
				(state, action) => {
					state.isLoadingTeamArtifacts = false;
					state.teamArtifactsLoaded = true;
					state.teamArtifacts = action.payload;
				}
			)
			.addCase(actions.getWorkflowTeamArtifactsAction.rejected, (state, action) => {
				state.isLoadingTeamArtifacts = false;
				state.teamArtifactsLoaded = true;
				state.teamArtifacts = [];
				state.teamArtifactsError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить материалы команды';
			})
			.addCase(actions.getWorkflowRecentTeamArtifactsAction.pending, (state) => {
				state.isLoadingRecentTeamArtifacts = true;
				state.recentTeamArtifactsError = null;
			})
			.addCase(
				actions.getWorkflowRecentTeamArtifactsAction.fulfilled,
				(state, action) => {
					state.isLoadingRecentTeamArtifacts = false;
					state.recentTeamArtifactsLoaded = true;
					state.recentTeamArtifacts = action.payload;
				}
			)
			.addCase(
				actions.getWorkflowRecentTeamArtifactsAction.rejected,
				(state, action) => {
					state.isLoadingRecentTeamArtifacts = false;
					state.recentTeamArtifactsLoaded = true;
					state.recentTeamArtifacts = [];
					state.recentTeamArtifactsError =
						(typeof action.payload === 'string' && action.payload) ||
						action.error?.message ||
						'Не удалось загрузить последние материалы';
				}
			)
			.addCase(actions.getWorkflowTeamActivityAction.pending, (state) => {
				state.isLoadingTeamActivity = true;
				state.teamActivityError = null;
			})
			.addCase(actions.getWorkflowTeamActivityAction.fulfilled, (state, action) => {
				state.isLoadingTeamActivity = false;
				state.teamActivityLoaded = true;
				state.teamActivityNextUrl = action.payload.next;
				state.teamActivity = action.meta.arg?.append
					? [...state.teamActivity, ...action.payload.items]
					: action.payload.items;
			})
			.addCase(actions.getWorkflowTeamActivityAction.rejected, (state, action) => {
				state.isLoadingTeamActivity = false;
				state.teamActivityLoaded = true;
				if (!action.meta.arg?.append) {
					state.teamActivity = [];
				}
				state.teamActivityError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить активность команды';
			})
			.addCase(actions.getWorkflowTasksAction.pending, (state) => {
				state.isLoadingTasks = true;
				state.tasksError = null;
			})
			.addCase(actions.getWorkflowTasksAction.fulfilled, (state, action) => {
				state.isLoadingTasks = false;
				state.tasksLoaded = true;
				state.teamSemesterId = action.payload.teamSemesterId;
				state.stageSet = action.payload.stageSet;
				state.stages = action.payload.stages;
				state.tasks = action.payload.tasks;
				state.outOfSetTasks = action.payload.outOfSetTasks;
			})
			.addCase(actions.getWorkflowTaskDetailAction.fulfilled, (state, action) => {
				const detail = action.payload;
				const merge = (task: IWorkflowStore['tasks'][number]) => {
					if (task.id !== detail.id) {
						return task;
					}

					return {
						...task,
						title: detail.title,
						description: detail.description,
						stageId: detail.stageId,
						status: detail.status,
						activitySphereIds: detail.activitySphereIds,
						assigneeIds: detail.assigneeIds,
						startAt: detail.startAt,
						dueAt: detail.dueAt,
						isRequired: detail.isRequired,
						descriptionLoaded: true,
					};
				};

				state.tasks = state.tasks.map(merge);
				state.outOfSetTasks = state.outOfSetTasks.map(merge);
			})
			.addCase(actions.getWorkflowTasksAction.rejected, (state, action) => {
				state.isLoadingTasks = false;
				state.tasksLoaded = true;
				state.tasksError =
					action.error?.message || 'Не удалось загрузить задачи команды';
			})
			.addCase(actions.createWorkflowTaskAction.pending, (state) => {
				state.isCreatingTask = true;
			})
			.addCase(actions.createWorkflowTaskAction.fulfilled, (state, action) => {
				state.isCreatingTask = false;
				state.teamSemesterId = action.payload.teamSemesterId;
				state.tasks = [...state.tasks, action.payload.task];
			})
			.addCase(actions.createWorkflowTaskAction.rejected, (state) => {
				state.isCreatingTask = false;
			})
			.addCase(actions.updateWorkflowTaskAction.pending, (state) => {
				state.isUpdatingTask = true;
			})
			.addCase(actions.updateWorkflowTaskAction.fulfilled, (state, action) => {
				state.isUpdatingTask = false;

				const merge = (task: IWorkflowStore['tasks'][number]) =>
					task.id === action.payload.task.id
						? mergeStoredWorkflowTask(task, action.payload.task)
						: task;

				state.tasks = state.tasks.map(merge);
				state.outOfSetTasks = state.outOfSetTasks.map(merge);
				state.dashboardMyTasks = state.dashboardMyTasks.map(merge);
			})
			.addCase(actions.updateWorkflowTaskAction.rejected, (state) => {
				state.isUpdatingTask = false;
			})
			.addCase(actions.updateWorkflowTaskStageAction.pending, (state) => {
				state.isUpdatingTask = true;
			})
			.addCase(actions.updateWorkflowTaskStageAction.fulfilled, (state, action) => {
				state.isUpdatingTask = false;

				const merge = (task: IWorkflowStore['tasks'][number]) =>
					task.id === action.payload.task.id
						? mergeStoredWorkflowTask(task, action.payload.task)
						: task;

				state.tasks = state.tasks.map(merge);
				state.outOfSetTasks = state.outOfSetTasks.map(merge);
				state.dashboardMyTasks = state.dashboardMyTasks.map(merge);
			})
			.addCase(actions.updateWorkflowTaskStageAction.rejected, (state) => {
				state.isUpdatingTask = false;
			})
			.addCase(actions.getWorkflowTaskArtifactsAction.pending, (state) => {
				state.isLoadingTaskArtifacts = true;
			})
			.addCase(actions.getWorkflowTaskArtifactsAction.fulfilled, (state, action) => {
				state.isLoadingTaskArtifacts = false;
				setTaskArtifacts(
					state,
					action.payload.taskId,
					action.payload.files,
					action.payload.links
				);
			})
			.addCase(actions.getWorkflowTaskArtifactsAction.rejected, (state) => {
				state.isLoadingTaskArtifacts = false;
			})
			.addCase(actions.createWorkflowTaskArtifactLinkAction.pending, (state) => {
				state.isSavingTaskArtifact = true;
			})
			.addCase(
				actions.createWorkflowTaskArtifactLinkAction.fulfilled,
				(state, action) => {
					state.isSavingTaskArtifact = false;
					appendTaskArtifactLink(
						state,
						action.payload.taskId,
						action.payload.link
					);
					invalidateTaskHistory(state, action.payload.taskId);
				}
			)
			.addCase(actions.createWorkflowTaskArtifactLinkAction.rejected, (state) => {
				state.isSavingTaskArtifact = false;
			})
			.addCase(actions.createWorkflowTaskArtifactFileAction.pending, (state) => {
				state.isSavingTaskArtifact = true;
			})
			.addCase(
				actions.createWorkflowTaskArtifactFileAction.fulfilled,
				(state, action) => {
					state.isSavingTaskArtifact = false;
					appendTaskArtifactFile(
						state,
						action.payload.taskId,
						action.payload.file
					);
					invalidateTaskHistory(state, action.payload.taskId);
				}
			)
			.addCase(actions.createWorkflowTaskArtifactFileAction.rejected, (state) => {
				state.isSavingTaskArtifact = false;
			})
			.addCase(actions.getWorkflowTaskCommentsAction.pending, (state) => {
				state.isLoadingTaskComments = true;
				state.taskCommentsError = null;
			})
			.addCase(actions.getWorkflowTaskCommentsAction.fulfilled, (state, action) => {
				state.isLoadingTaskComments = false;
				setTaskComments(state, action.payload.taskId, action.payload.comments);
			})
			.addCase(actions.getWorkflowTaskCommentsAction.rejected, (state, action) => {
				state.isLoadingTaskComments = false;
				state.taskCommentsError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить комментарии';
			})
			.addCase(actions.createWorkflowTaskCommentAction.pending, (state) => {
				state.isSavingTaskComment = true;
				state.taskCommentsError = null;
			})
			.addCase(actions.createWorkflowTaskCommentAction.fulfilled, (state, action) => {
				state.isSavingTaskComment = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskComments(state, action.payload.taskId, [
						...task.comments,
						action.payload.comment,
					]);
				}

				invalidateTaskHistory(state, action.payload.taskId);
			})
			.addCase(actions.createWorkflowTaskCommentAction.rejected, (state, action) => {
				state.isSavingTaskComment = false;
				state.taskCommentsError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось добавить комментарий';
			})
			.addCase(actions.updateWorkflowTaskCommentAction.pending, (state) => {
				state.isSavingTaskComment = true;
				state.taskCommentsError = null;
			})
			.addCase(actions.updateWorkflowTaskCommentAction.fulfilled, (state, action) => {
				state.isSavingTaskComment = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskComments(
						state,
						action.payload.taskId,
						task.comments.map((item) =>
							item.id === action.payload.comment.id
								? action.payload.comment
								: item
						)
					);
				}
			})
			.addCase(actions.updateWorkflowTaskCommentAction.rejected, (state, action) => {
				state.isSavingTaskComment = false;
				state.taskCommentsError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось сохранить комментарий';
			})
			.addCase(actions.deleteWorkflowTaskCommentAction.pending, (state) => {
				state.isSavingTaskComment = true;
				state.taskCommentsError = null;
			})
			.addCase(actions.deleteWorkflowTaskCommentAction.fulfilled, (state, action) => {
				state.isSavingTaskComment = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskComments(
						state,
						action.payload.taskId,
						task.comments.filter(
							(item) => item.id !== action.payload.commentId
						)
					);
				}
			})
			.addCase(actions.deleteWorkflowTaskCommentAction.rejected, (state, action) => {
				state.isSavingTaskComment = false;
				state.taskCommentsError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось удалить комментарий';
			})
			.addCase(actions.getWorkflowTaskSubtasksAction.pending, (state) => {
				state.isLoadingTaskSubtasks = true;
				state.taskSubtasksError = null;
			})
			.addCase(actions.getWorkflowTaskSubtasksAction.fulfilled, (state, action) => {
				state.isLoadingTaskSubtasks = false;
				setTaskSubtasks(state, action.payload.taskId, action.payload.subtasks);
			})
			.addCase(actions.getWorkflowTaskSubtasksAction.rejected, (state, action) => {
				state.isLoadingTaskSubtasks = false;
				state.taskSubtasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить подзадачи';
			})
			.addCase(actions.createWorkflowTaskSubtaskAction.pending, (state) => {
				state.isCreatingTaskSubtask = true;
				state.taskSubtasksError = null;
			})
			.addCase(actions.createWorkflowTaskSubtaskAction.fulfilled, (state, action) => {
				state.isCreatingTaskSubtask = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskSubtasks(state, action.payload.taskId, [
						...task.subtasks,
						action.payload.subtask,
					]);
				}
			})
			.addCase(actions.createWorkflowTaskSubtaskAction.rejected, (state, action) => {
				state.isCreatingTaskSubtask = false;
				state.taskSubtasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось добавить подзадачу';
			})
			.addCase(actions.toggleWorkflowTaskSubtaskAction.fulfilled, (state, action) => {
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskSubtasks(
						state,
						action.payload.taskId,
						task.subtasks.map((item) =>
							item.id === action.payload.subtask.id
								? action.payload.subtask
								: item
						)
					);
				}
			})
			.addCase(actions.toggleWorkflowTaskSubtaskAction.rejected, (state, action) => {
				state.taskSubtasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось обновить подзадачу';
			})
			.addCase(actions.updateWorkflowTaskSubtaskAction.pending, (state) => {
				state.isSavingTaskSubtask = true;
				state.taskSubtasksError = null;
			})
			.addCase(actions.updateWorkflowTaskSubtaskAction.fulfilled, (state, action) => {
				state.isSavingTaskSubtask = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskSubtasks(
						state,
						action.payload.taskId,
						task.subtasks.map((item) =>
							item.id === action.payload.subtask.id
								? action.payload.subtask
								: item
						)
					);
				}
			})
			.addCase(actions.updateWorkflowTaskSubtaskAction.rejected, (state, action) => {
				state.isSavingTaskSubtask = false;
				state.taskSubtasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось сохранить подзадачу';
			})
			.addCase(actions.deleteWorkflowTaskSubtaskAction.pending, (state) => {
				state.isSavingTaskSubtask = true;
				state.taskSubtasksError = null;
			})
			.addCase(actions.deleteWorkflowTaskSubtaskAction.fulfilled, (state, action) => {
				state.isSavingTaskSubtask = false;
				const task =
					state.tasks.find((item) => item.id === action.payload.taskId) ||
					state.outOfSetTasks.find((item) => item.id === action.payload.taskId);

				if (task) {
					setTaskSubtasks(
						state,
						action.payload.taskId,
						task.subtasks.filter(
							(item) => item.id !== action.payload.subtaskId
						)
					);
				}
			})
			.addCase(actions.deleteWorkflowTaskSubtaskAction.rejected, (state, action) => {
				state.isSavingTaskSubtask = false;
				state.taskSubtasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось удалить подзадачу';
			})
			.addCase(actions.getWorkflowTaskHistoryAction.pending, (state) => {
				state.isLoadingTaskHistory = true;
				state.taskHistoryError = null;
				state.taskHistoryNextUrl = null;
				state.taskHistoryPreviousUrl = null;
			})
			.addCase(actions.getWorkflowTaskHistoryAction.fulfilled, (state, action) => {
				state.isLoadingTaskHistory = false;
				state.taskHistoryForTaskId = action.payload.taskId;
				state.taskHistoryNextUrl = action.payload.next;
				state.taskHistoryPreviousUrl = action.payload.previous;
				setTaskHistory(state, action.payload.taskId, action.payload.history);
			})
			.addCase(actions.getWorkflowTaskHistoryAction.rejected, (state, action) => {
				state.isLoadingTaskHistory = false;
				state.taskHistoryError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить историю';
			})
			.addCase(actions.loadMoreWorkflowTaskHistoryAction.pending, (state) => {
				state.isLoadingMoreTaskHistory = true;
				state.taskHistoryError = null;
			})
			.addCase(
				actions.loadMoreWorkflowTaskHistoryAction.fulfilled,
				(state, action) => {
					state.isLoadingMoreTaskHistory = false;
					state.taskHistoryNextUrl = action.payload.next;
					state.taskHistoryPreviousUrl = action.payload.previous;
					setTaskHistory(state, action.payload.taskId, action.payload.history, {
						append: true,
					});
				}
			)
			.addCase(actions.loadMoreWorkflowTaskHistoryAction.rejected, (state, action) => {
				state.isLoadingMoreTaskHistory = false;
				state.taskHistoryError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить историю';
			});
	},
});

export const { setWorkflowTeamSemesterId } = workflowSlice.actions;