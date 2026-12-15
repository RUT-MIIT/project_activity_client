export type TEventType =
	| 'customer_meeting'
	| 'assessment'
	| 'checkpoint'
	| 'expert_pipe'
	| 'expertise'
	| 'pre_defense'
	| 'defense';

export type TEventStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';

export type TWorkflowEventApiStatus = 'planned' | 'cancelled' | 'completed';

export type TWorkflowEventDateType = 'datetime' | 'date_range';

export type TEventFormat = 'offline' | 'online';

export type TEventsView = 'calendar' | 'timeline';

export interface IEventMaterial {
	name: string;
}

export interface IWorkflowEvent {
	id: number;
	type: TEventType;
	title: string;
	startAt: string;
	endAt?: string;
	status?: 'cancelled';
	description?: string;
	extra?: string;
	format?: TEventFormat;
	place?: string;
	meetingUrl?: string;
	assessmentKind?: string;
	resultRequirements?: string;
	criteria?: string;
	preparation?: string;
	materials?: IEventMaterial[];
	relatedModuleLabel?: string;
	relatedModulePath?: string;
	eventTypeTitle?: string;
	targetGroupNames?: string[];
	targetTeamNames?: string[];
	createdByName?: string;
	fileTitle?: string;
	fileOriginalName?: string;
	fileDownloadPath?: string;
	canEdit?: boolean;
	apiStatus?: TWorkflowEventApiStatus;
	dateType?: TWorkflowEventDateType;
	eventTypeId?: number;
	studyGroupIds?: number[];
	teamSemesterIds?: number[];
	startsAtIso?: string | null;
	startDateRaw?: string | null;
	endDateRaw?: string | null;
	locationRaw?: string;
}
