import type { IWorkflowEventListItem } from '../../../store/workflow-events/types';

import {
	formatDate,
	formatTime,
} from '../../Workflow/lib/events';

const formatIsoDate = (dateKey: string) => {
	const [year, month, day] = dateKey.split('-').map(Number);

	return `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
};

export const formatWorkflowEventListSchedule = (
	event: IWorkflowEventListItem
) => {
	if (event.dateType === 'datetime' && event.startsAt) {
		return `${formatDate(event.startsAt)}, ${formatTime(event.startsAt)}`;
	}

	if (event.startDate && event.endDate) {
		return `${formatIsoDate(event.startDate)} — ${formatIsoDate(event.endDate)}`;
	}

	if (event.startDate) {
		return formatIsoDate(event.startDate);
	}

	return 'Дата не указана';
};

export const getWorkflowEventListStatusLabel = (
	status: IWorkflowEventListItem['status']
) => {
	switch (status) {
		case 'planned':
			return 'Запланировано';
		case 'completed':
			return 'Завершено';
		case 'cancelled':
			return 'Отменено';
		default:
			return status;
	}
};

export const getWorkflowEventListStatusColor = (
	status: IWorkflowEventListItem['status']
): 'blue' | 'green' | 'grey' | 'red' => {
	switch (status) {
		case 'planned':
			return 'blue';
		case 'completed':
			return 'grey';
		case 'cancelled':
			return 'red';
		default:
			return 'blue';
	}
};