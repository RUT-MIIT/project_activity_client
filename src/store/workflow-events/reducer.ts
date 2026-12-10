import type { IWorkflowEventsStore } from './types';

import { createSlice } from '@reduxjs/toolkit';

import * as actions from './actions';

const initialState: IWorkflowEventsStore = {
	items: [],
	isLoadingList: false,
	listLoaded: false,
	listError: null,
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
			});
	},
});