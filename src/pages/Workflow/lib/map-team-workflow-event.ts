import type { IWorkflowEvent, TEventType } from '../types/events';
import type {
	IWorkflowEventDetailDto,
	IWorkflowEventListItemDto,
} from '../../../store/workflow-events/types';

export const mapEventTypeCode = (code: string): TEventType => {
	switch (code) {
		case 'customer_meeting':
			return 'customer_meeting';
		case 'checkpoint':
			return 'checkpoint';
		case 'defense':
			return 'defense';
		case 'pre_defense':
			return 'pre_defense';
		default:
			return 'checkpoint';
	}
};

export const mapTeamWorkflowEventDto = (
	dto: IWorkflowEventListItemDto
): IWorkflowEvent => {
	let startAt = new Date().toISOString();
	let endAt: string | undefined;

	if (dto.date_type === 'datetime' && dto.starts_at) {
		startAt = dto.starts_at;
	} else if (dto.start_date) {
		startAt = `${dto.start_date}T00:00:00`;

		if (dto.end_date) {
			endAt = `${dto.end_date}T23:59:59`;
		}
	}

	return {
		id: dto.id,
		type: mapEventTypeCode(dto.event_type.code),
		title: dto.title,
		startAt,
		endAt,
		status: dto.status === 'cancelled' ? 'cancelled' : undefined,
		eventTypeTitle: dto.event_type.title,
	};
};

export const mapWorkflowEventDetailDto = (
	dto: IWorkflowEventDetailDto
): IWorkflowEvent => {
	const base = mapTeamWorkflowEventDto(dto);
	const format = dto.format;

	return {
		...base,
		format,
		place: format === 'offline' ? dto.location : undefined,
		meetingUrl: format === 'online' ? dto.location : undefined,
		description: dto.description?.trim() || undefined,
		targetGroupNames: dto.targets?.study_groups?.map((group) => group.name) ?? [],
		targetTeamNames:
			dto.targets?.team_semesters?.map((team) => team.team_name) ?? [],
		createdByName: dto.created_by?.full_name,
		fileTitle: dto.file?.title,
		fileOriginalName: dto.file?.original_name,
		fileDownloadPath: dto.file?.url,
		materials: dto.file
			? [
					{
						name: dto.file.title?.trim() || dto.file.original_name,
					},
			  ]
			: undefined,
		canEdit: dto.can_edit,
		apiStatus: dto.status,
		dateType: dto.date_type,
		eventTypeId: dto.event_type.id,
		studyGroupIds: dto.targets?.study_groups?.map((group) => group.id) ?? [],
		teamSemesterIds:
			dto.targets?.team_semesters?.map((teamSemester) => teamSemester.id) ?? [],
		startsAtIso: dto.starts_at,
		startDateRaw: dto.start_date,
		endDateRaw: dto.end_date,
		locationRaw: dto.location ?? '',
	};
};