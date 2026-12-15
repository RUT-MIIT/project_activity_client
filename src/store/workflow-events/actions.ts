import type { IWorkflowEvent } from '../../pages/Workflow/types/events';
import type {
	ICreateWorkflowEventPayload,
	IGetTeamSemesterEventsQuery,
	IGetWorkflowEventsQuery,
	IUpdateWorkflowEventPayload,
	IWorkflowEventListItem,
	IWorkflowEventType,
	TWorkflowEventApiStatus,
} from './types';

import { createAsyncThunk } from '@reduxjs/toolkit';

import {
	createWorkflowEvent,
	getTeamSemesterWorkflowEvents,
	getWorkflowEventDetail,
	getWorkflowEventTypes,
	getWorkflowEvents,
	patchWorkflowEventStatus,
	updateWorkflowEvent,
} from '../../shared/api/workflow-events';
import {
	mapTeamWorkflowEventDto,
	mapWorkflowEventDetailDto,
} from '../../pages/Workflow/lib/map-team-workflow-event';
import { mapWorkflowEventListItemDto, mapWorkflowEventTypeDto } from './lib';

export type IGetTeamSemesterEventsListPayload = {
	teamSemesterId: number;
	query?: IGetTeamSemesterEventsQuery;
};

const toErrorMessage = (error: unknown, fallback: string) =>
	error instanceof Error ? error.message : fallback;

export const getWorkflowEventsListAction = createAsyncThunk<
	IWorkflowEventListItem[],
	IGetWorkflowEventsQuery | void
>('workflowEvents/getList', async (params, { rejectWithValue }) => {
	try {
		const list = await getWorkflowEvents({
			semester_id: 'actual',
			...params,
		});

		return list.map(mapWorkflowEventListItemDto);
	} catch (error) {
		return rejectWithValue(
			toErrorMessage(error, 'Не удалось загрузить мероприятия')
		);
	}
});

export const getWorkflowEventTypesAction = createAsyncThunk<IWorkflowEventType[]>(
	'workflowEvents/getTypes',
	async (_, { rejectWithValue }) => {
		try {
			const list = await getWorkflowEventTypes();

			return list
				.filter((item) => item.can_create !== false)
				.map(mapWorkflowEventTypeDto);
		} catch (error) {
			return rejectWithValue(
				toErrorMessage(error, 'Не удалось загрузить типы мероприятий')
			);
		}
	}
);

export const getTeamSemesterEventsListAction = createAsyncThunk<
	{ teamSemesterId: number; events: IWorkflowEvent[] },
	IGetTeamSemesterEventsListPayload
>(
	'workflowEvents/getTeamCalendar',
	async ({ teamSemesterId, query }, { rejectWithValue }) => {
		try {
			const list = await getTeamSemesterWorkflowEvents(teamSemesterId, query);

			return {
				teamSemesterId,
				events: list.map(mapTeamWorkflowEventDto),
			};
		} catch (error) {
			return rejectWithValue(
				toErrorMessage(error, 'Не удалось загрузить мероприятия команды')
			);
		}
	}
);

export const getWorkflowEventDetailAction = createAsyncThunk<
	IWorkflowEvent,
	number
>('workflowEvents/getDetail', async (eventId, { rejectWithValue }) => {
	try {
		const detail = await getWorkflowEventDetail(eventId);

		return mapWorkflowEventDetailDto(detail);
	} catch (error) {
		return rejectWithValue(
			toErrorMessage(error, 'Не удалось загрузить карточку мероприятия')
		);
	}
});

export const createWorkflowEventAction = createAsyncThunk<
	void,
	ICreateWorkflowEventPayload
>('workflowEvents/create', async (payload, { rejectWithValue }) => {
	try {
		await createWorkflowEvent(payload);
	} catch (error) {
		return rejectWithValue(
			toErrorMessage(error, 'Не удалось создать мероприятие')
		);
	}
});

export const updateWorkflowEventAction = createAsyncThunk<
	number,
	IUpdateWorkflowEventPayload
>('workflowEvents/update', async (payload, { rejectWithValue }) => {
	try {
		await updateWorkflowEvent(payload);

		return payload.eventId;
	} catch (error) {
		return rejectWithValue(
			toErrorMessage(error, 'Не удалось сохранить мероприятие')
		);
	}
});

export const patchWorkflowEventStatusAction = createAsyncThunk<
	number,
	{ eventId: number; status: TWorkflowEventApiStatus }
>(
	'workflowEvents/patchStatus',
	async ({ eventId, status }, { rejectWithValue }) => {
		try {
			await patchWorkflowEventStatus(eventId, status);

			return eventId;
		} catch (error) {
			return rejectWithValue(
				toErrorMessage(error, 'Не удалось изменить статус мероприятия')
			);
		}
	}
);