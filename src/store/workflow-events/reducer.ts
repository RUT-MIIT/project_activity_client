import type { IWorkflowEventsStore } from './types';

import { createSlice } from '@reduxjs/toolkit';

import * as actions from './actions';

const initialState: IWorkflowEventsStore = {
	items: [],
	isLoadingList: false,
	listLoaded: false,
	listError: null,
	teamCalendarEvents: [],
	isLoadingTeamCalendar: false,
	teamCalendarLoaded: false,
	teamCalendarError: null,
	teamCalendarSemesterId: null,
	eventDetail: null,
	eventDetailId: null,
	isLoadingEventDetail: false,
	eventDetailError: null,
	eventTypes: [],
	isLoadingEventTypes: false,
	eventTypesLoaded: false,
	eventTypesError: null,
	isCreating: false,
	isUpdating: false,
};

export const workflowEventsSlice = createSlice({
	name: 'workflowEvents',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(actions.getWorkflowEventsListAction.pending, (state) => {
				state.isLoadingList = true;
				state.listError = null;
			})
			.addCase(actions.getWorkflowEventsListAction.fulfilled, (state, action) => {
				state.isLoadingList = false;
				state.listLoaded = true;
				state.items = action.payload;
			})
			.addCase(actions.getWorkflowEventsListAction.rejected, (state, action) => {
				state.isLoadingList = false;
				state.listLoaded = true;
				state.listError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить мероприятия';
			})
			.addCase(actions.getWorkflowEventTypesAction.pending, (state) => {
				state.isLoadingEventTypes = true;
				state.eventTypesError = null;
			})
			.addCase(actions.getWorkflowEventTypesAction.fulfilled, (state, action) => {
				state.isLoadingEventTypes = false;
				state.eventTypesLoaded = true;
				state.eventTypes = action.payload;
			})
			.addCase(actions.getWorkflowEventTypesAction.rejected, (state, action) => {
				state.isLoadingEventTypes = false;
				state.eventTypesLoaded = true;
				state.eventTypesError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить типы мероприятий';
			})
			.addCase(actions.getTeamSemesterEventsListAction.pending, (state) => {
				state.isLoadingTeamCalendar = true;
				state.teamCalendarError = null;
			})
			.addCase(
				actions.getTeamSemesterEventsListAction.fulfilled,
				(state, action) => {
					state.isLoadingTeamCalendar = false;
					state.teamCalendarLoaded = true;
					state.teamCalendarSemesterId = action.payload.teamSemesterId;
					state.teamCalendarEvents = action.payload.events;
				}
			)
			.addCase(actions.getTeamSemesterEventsListAction.rejected, (state, action) => {
				state.isLoadingTeamCalendar = false;
				state.teamCalendarLoaded = true;
				state.teamCalendarEvents = [];
				state.teamCalendarError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить мероприятия команды';
			})
			.addCase(actions.getWorkflowEventDetailAction.pending, (state) => {
				state.isLoadingEventDetail = true;
				state.eventDetailError = null;
			})
			.addCase(actions.getWorkflowEventDetailAction.fulfilled, (state, action) => {
				state.isLoadingEventDetail = false;
				state.eventDetail = action.payload;
				state.eventDetailId = action.payload.id;
			})
			.addCase(actions.getWorkflowEventDetailAction.rejected, (state, action) => {
				state.isLoadingEventDetail = false;
				state.eventDetail = null;
				state.eventDetailId = null;
				state.eventDetailError =
					(typeof action.payload === 'string' && action.payload) ||
					action.error?.message ||
					'Не удалось загрузить карточку мероприятия';
			})
			.addCase(actions.createWorkflowEventAction.pending, (state) => {
				state.isCreating = true;
			})
			.addCase(actions.createWorkflowEventAction.fulfilled, (state) => {
				state.isCreating = false;
			})
			.addCase(actions.createWorkflowEventAction.rejected, (state) => {
				state.isCreating = false;
			})
			.addCase(actions.updateWorkflowEventAction.pending, (state) => {
				state.isUpdating = true;
			})
			.addCase(actions.updateWorkflowEventAction.fulfilled, (state) => {
				state.isUpdating = false;
			})
			.addCase(actions.updateWorkflowEventAction.rejected, (state) => {
				state.isUpdating = false;
			})
			.addCase(actions.patchWorkflowEventStatusAction.pending, (state) => {
				state.isUpdating = true;
			})
			.addCase(actions.patchWorkflowEventStatusAction.fulfilled, (state) => {
				state.isUpdating = false;
			})
			.addCase(actions.patchWorkflowEventStatusAction.rejected, (state) => {
				state.isUpdating = false;
			});
	},
});