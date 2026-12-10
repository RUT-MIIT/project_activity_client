export type TWorkflowEventApiStatus = 'planned' | 'cancelled' | 'completed';

export type TWorkflowEventDateType = 'datetime' | 'date_range';

export interface IWorkflowEventTypeDto {
	id: number;
	code: string;
	title: string;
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

export interface IWorkflowEventsStore {
	items: IWorkflowEventListItem[];
	isLoadingList: boolean;
	listLoaded: boolean;
	listError: string | null;
}