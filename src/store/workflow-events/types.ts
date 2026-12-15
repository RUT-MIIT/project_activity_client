import type { IWorkflowEvent } from '../../pages/Workflow/types/events';

export type TWorkflowEventApiStatus = 'planned' | 'cancelled' | 'completed';

export type TWorkflowEventDateType = 'datetime' | 'date_range';

export interface IWorkflowEventTypeDto {
	id: number;
	code: string;
	title: string;
	description?: string;
	can_create?: boolean;
}

export interface IWorkflowEventType {
	id: number;
	code: string;
	title: string;
	description: string;
}

export interface IWorkflowEventListItemDto {
	id: number;
	title: string;
	event_type: IWorkflowEventTypeDto;
	status: TWorkflowEventApiStatus;
	date_type: TWorkflowEventDateType;
	starts_at: string | null;
	start_date: string | null;
	end_date: string | null;
}

export interface IWorkflowEventFileDto {
	title: string;
	url: string;
	original_name: string;
	mime_type?: string;
	size?: number;
}

export interface IWorkflowEventTargetsDto {
	study_groups: { id: number; name: string }[];
	team_semesters: {
		id: number;
		team_id: number;
		team_name: string;
	}[];
}

export interface IWorkflowEventCreatedByDto {
	id: number;
	first_name?: string;
	last_name?: string;
	full_name: string;
}

export interface IWorkflowEventDetailDto extends IWorkflowEventListItemDto {
	format?: TWorkflowEventFormat;
	location?: string;
	description?: string;
	semester_id?: number;
	file?: IWorkflowEventFileDto | null;
	targets?: IWorkflowEventTargetsDto;
	created_by?: IWorkflowEventCreatedByDto;
	created_at?: string;
	updated_at?: string;
	can_edit?: boolean;
}

export interface IWorkflowEventListItem {
	id: number;
	title: string;
	eventType: IWorkflowEventTypeDto;
	status: TWorkflowEventApiStatus;
	dateType: TWorkflowEventDateType;
	startsAt: string | null;
	startDate: string | null;
	endDate: string | null;
}

export interface IGetTeamSemesterEventsQuery {
	status?: TWorkflowEventApiStatus;
	event_type_id?: number;
	date_from?: string;
	date_to?: string;
}

export interface IGetWorkflowEventsQuery {
	semester_id?: number | 'actual' | 'next';
	institute_code?: string;
	study_group_id?: number;
	team_semester_id?: number;
	status?: TWorkflowEventApiStatus;
	event_type_id?: number;
	date_from?: string;
	date_to?: string;
}

export type TWorkflowEventFormat = 'offline' | 'online';

export interface ICreateWorkflowEventPayload {
	title: string;
	eventTypeId: number;
	dateType: TWorkflowEventDateType;
	startsAt: string | null;
	startDate: string | null;
	endDate: string | null;
	format: TWorkflowEventFormat;
	location: string;
	description: string;
	studyGroupIds: number[];
	teamSemesterIds: number[];
	file: File | null;
}

export interface IUpdateWorkflowEventPayload {
	eventId: number;
	title: string;
	eventTypeId: number;
	dateType: TWorkflowEventDateType;
	startsAt: string | null;
	startDate: string | null;
	endDate: string | null;
	format: TWorkflowEventFormat;
	location: string;
	description: string;
	studyGroupIds: number[];
	teamSemesterIds: number[];
	file: File | null;
	removeFile: boolean;
	status?: TWorkflowEventApiStatus;
}

export interface IWorkflowEventsStore {
	items: IWorkflowEventListItem[];
	isLoadingList: boolean;
	listLoaded: boolean;
	listError: string | null;
	teamCalendarEvents: IWorkflowEvent[];
	isLoadingTeamCalendar: boolean;
	teamCalendarLoaded: boolean;
	teamCalendarError: string | null;
	teamCalendarSemesterId: number | null;
	eventDetail: IWorkflowEvent | null;
	eventDetailId: number | null;
	isLoadingEventDetail: boolean;
	eventDetailError: string | null;
	eventTypes: IWorkflowEventType[];
	isLoadingEventTypes: boolean;
	eventTypesLoaded: boolean;
	eventTypesError: string | null;
	isCreating: boolean;
	isUpdating: boolean;
}