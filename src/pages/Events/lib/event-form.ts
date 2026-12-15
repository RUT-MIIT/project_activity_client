import type { TWorkflowEventDateType } from '../../../store/workflow-events/types';

export const EVENT_FILE_MAX_BYTES = 20 * 1024 * 1024;

export const eventDateTypeOptions: { id: TWorkflowEventDateType; label: string }[] =
	[
		{ id: 'datetime', label: 'Дата и время' },
		{ id: 'date_range', label: 'Период дат' },
	];

export const eventFormatOptions: { id: 'offline' | 'online'; label: string }[] = [
	{ id: 'offline', label: 'Очно' },
	{ id: 'online', label: 'Онлайн' },
];

export const EVENT_HOUR_FROM = 8;
export const EVENT_HOUR_TO = 20;

export const eventHourOptions = Array.from(
	{ length: EVENT_HOUR_TO - EVENT_HOUR_FROM + 1 },
	(_, index) => {
		const value = String(EVENT_HOUR_FROM + index).padStart(2, '0');

		return { id: value, label: value };
	}
);

export const eventMinuteOptions = Array.from({ length: 12 }, (_, index) => {
	const value = String(index * 5).padStart(2, '0');

	return { id: value, label: value };
});

export const joinEventTime = (hour: string, minute: string) =>
	hour && minute ? `${hour}:${minute}` : '';

export const todayDateInputValue = () => {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');

	return `${now.getFullYear()}-${month}-${day}`;
};

export const snapEventMinuteToStep = (minute: number) =>
	String(Math.min(55, Math.max(0, Math.round(minute / 5) * 5))).padStart(2, '0');

export const parseEventStartsAtToForm = (startsAt: string | null | undefined) => {
	if (!startsAt) {
		return { eventDate: '', eventHour: '', eventMinute: '' };
	}

	const date = new Date(startsAt);

	if (Number.isNaN(date.getTime())) {
		return { eventDate: '', eventHour: '', eventMinute: '' };
	}

	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	return {
		eventDate: `${date.getFullYear()}-${month}-${day}`,
		eventHour: String(date.getHours()).padStart(2, '0'),
		eventMinute: snapEventMinuteToStep(date.getMinutes()),
	};
};

export const toEventStartsAtIso = (localDateTime: string) => {
	const date = new Date(localDateTime);

	if (Number.isNaN(date.getTime())) {
		return null;
	}

	return date.toISOString();
};

export const getEventFileError = (file: File | null) => {
	if (!file) {
		return '';
	}

	if (file.size > EVENT_FILE_MAX_BYTES) {
		return 'Файл больше 20 МБ';
	}

	return '';
};

export const getEventDateTimeError = (
	eventDate: string,
	eventHour: string,
	eventMinute: string
) => {
	if (!eventDate && !eventHour && !eventMinute) {
		return 'Укажите дату и время';
	}

	if (!eventDate) {
		return 'Укажите дату';
	}

	if (!eventHour) {
		return 'Укажите часы';
	}

	if (!eventMinute) {
		return 'Укажите минуты';
	}

	const eventTime = joinEventTime(eventHour, eventMinute);
	const startsAtDate = new Date(`${eventDate}T${eventTime}`);

	if (Number.isNaN(startsAtDate.getTime()) || startsAtDate.getTime() <= Date.now()) {
		return 'Дата и время должны быть в будущем';
	}

	return '';
};

export const getEventScheduleError = (
	dateType: TWorkflowEventDateType,
	startDate: string,
	endDate: string
) => {
	const today = todayDateInputValue();

	if (dateType === 'datetime') {
		return '';
	}

	if (!startDate || !endDate) {
		return 'Укажите начало и конец периода';
	}

	if (startDate < today) {
		return 'Дата начала не может быть в прошлом';
	}

	if (endDate < startDate) {
		return 'Дата окончания раньше даты начала';
	}

	return '';
};
