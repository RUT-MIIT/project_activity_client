import type { IWorkflowStore } from './types';

import { createSlice } from '@reduxjs/toolkit';

import * as actions from './actions';

const initialState: IWorkflowStore = {
	isLoadingBoard: false,
	isSavingBoard: false,
	isLoadingReference: false,
	isLoadingTasks: false,
	isCreatingTask: false,
	taskStatuses: [],
	activityAreas: [],
	tasks: [],
	teamSemesterId: null,
	tasksLoaded: false,
	tasksError: null,
	error: null,
	referenceLoaded: false,
};

export const workflowSlice = createSlice({
	name: 'workflow',
	initialState,
	reducers: {},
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
			.addCase(actions.getWorkflowTasksAction.pending, (state) => {
				state.isLoadingTasks = true;
				state.tasksError = null;
			})
			.addCase(actions.getWorkflowTasksAction.fulfilled, (state, action) => {
				state.isLoadingTasks = false;
				state.tasksLoaded = true;
				state.teamSemesterId = action.payload.teamSemesterId;
				state.tasks = action.payload.tasks;
			})
			.addCase(actions.getWorkflowTasksAction.rejected, (state, action) => {
				state.isLoadingTasks = false;
				state.tasksLoaded = true;
				state.tasksError =
					action.error?.message || 'Не удалось загрузить задачи команды';
			})
			.addCase(actions.createWorkflowTaskAction.pending, (state) => {
				state.isCreatingTask = true;
				state.tasksError = null;
			})
			.addCase(actions.createWorkflowTaskAction.fulfilled, (state, action) => {
				state.isCreatingTask = false;
				state.teamSemesterId = action.payload.teamSemesterId;
				state.tasks = [...state.tasks, action.payload.task];
			})
			.addCase(actions.createWorkflowTaskAction.rejected, (state, action) => {
				state.isCreatingTask = false;
				state.tasksError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось создать задачу';
			});
	},
});