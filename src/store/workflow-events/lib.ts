import type {
	IWorkflowEventListItem,
	IWorkflowEventListItemDto,
	IWorkflowEventType,
	IWorkflowEventTypeDto,
} from './types';

export const mapWorkflowEventTypeDto = (
	dto: IWorkflowEventTypeDto
): IWorkflowEventType => ({
	id: dto.id,
	code: dto.code,
	title: dto.title,
	description: dto.description?.trim() ?? '',
});

export const mapWorkflowEventListItemDto = (
	dto: IWorkflowEventListItemDto
): IWorkflowEventListItem => ({
	id: dto.id,
	title: dto.title,
	eventType: dto.event_type,
	status: dto.status,
	dateType: dto.date_type,
	startsAt: dto.starts_at,
	startDate: dto.start_date,
	endDate: dto.end_date,
});