import type {
	IGetWorkflowEventsQuery,
	IWorkflowEventListItem,
} from './types';

import { createAsyncThunk } from '@reduxjs/toolkit';

import { getWorkflowEvents } from '../../shared/api/workflow-events';
import { mapWorkflowEventListItemDto } from './lib';

export const getWorkflowEventsListAction = createAsyncThunk<
	IWorkflowEventListItem[],
	IGetWorkflowEventsQuery | void
>('workflowEvents/getList', async (params) => {
	const list = await getWorkflowEvents({
		semester_id: 'actual',
		...params,
	});

	return list.map(mapWorkflowEventListItemDto);
});