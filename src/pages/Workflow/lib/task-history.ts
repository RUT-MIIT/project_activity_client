import type { ITaskHistoryItem } from '../types/tasks';
import type {
	IProjectTaskHistoryEventDto,
	IProjectTaskHistoryNamedValueDto,
	IProjectTaskHistorySubtaskSnapshotDto,
	TProjectTaskHistoryChangesDto,
} from '../../../store/workflow/types';

import { formatTaskDate } from './tasks';

const fieldLabels: Partial<Record<keyof TProjectTaskHistoryChangesDto, string>> = {
	title: 'Название',
	description: 'Описание',
	start_date: 'Дата начала',
	due_date: 'Дата завершения',
	stage: 'Этап',
	status: 'Статус',
	assignees: 'Исполнители',
	activity_areas: 'Сферы деятельности',
};

export const formatTaskHistoryDateTime = (value: string) => {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return date.toLocaleString('ru-RU', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
};

const formatHistoryScalar = (value: string | null | undefined) => {
	if (value == null || value === '') {
		return 'не указано';
	}

	if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
		return formatTaskDate(value.slice(0, 10));
	}

	return value;
};

const formatNamedEntity = (
	value: IProjectTaskHistoryNamedValueDto | null | undefined
) => {
	if (!value) {
		return 'не указано';
	}

	return value.name;
};

const formatNamedList = (
	value: IProjectTaskHistoryNamedValueDto[] | null | undefined
) => {
	if (!value || value.length === 0) {
		return 'нет';
	}

	return [...value]
		.sort((left, right) => left.id - right.id)
		.map((item) => item.name)
		.join(', ');
};

const namedListsEqual = (
	before: IProjectTaskHistoryNamedValueDto[] | null | undefined,
	after: IProjectTaskHistoryNamedValueDto[] | null | undefined
) => {
	const beforeIds = (before ?? []).map((item) => item.id).sort((a, b) => a - b);
	const afterIds = (after ?? []).map((item) => item.id).sort((a, b) => a - b);

	if (beforeIds.length !== afterIds.length) {
		return false;
	}

	return beforeIds.every((id, index) => id === afterIds[index]);
};

const formatChangeValue = (
	field: keyof TProjectTaskHistoryChangesDto,
	value: unknown
): string => {
	if (value == null) {
		return 'не указано';
	}

	switch (field) {
		case 'title':
		case 'description':
			return formatHistoryScalar(value as string);
		case 'start_date':
		case 'due_date':
			return formatHistoryScalar(value as string | null);
		case 'stage':
		case 'status':
			return formatNamedEntity(value as IProjectTaskHistoryNamedValueDto | null);
		case 'assignees':
		case 'activity_areas':
			return formatNamedList(value as IProjectTaskHistoryNamedValueDto[]);
		default:
			return String(value);
	}
};

const formatFieldChangeLine = (
	field: keyof TProjectTaskHistoryChangesDto,
	before: unknown,
	after: unknown
): string | null => {
	const label = fieldLabels[field] ?? field;

	if (field === 'assignees' || field === 'activity_areas') {
		const beforeList = before as IProjectTaskHistoryNamedValueDto[] | null;
		const afterList = after as IProjectTaskHistoryNamedValueDto[] | null;

		if (namedListsEqual(beforeList, afterList)) {
			return null;
		}

		return `${label}: ${formatNamedList(beforeList)} → ${formatNamedList(afterList)}`;
	}

	const beforeText = formatChangeValue(field, before);
	const afterText = formatChangeValue(field, after);

	if (beforeText === afterText) {
		return null;
	}

	return `${label}: ${beforeText} → ${afterText}`;
};

const formatCommentAddedDetails = (
	dto: IProjectTaskHistoryEventDto
): string[] => {
	const text = dto.changes.comment?.after?.text?.trim();

	if (!text) {
		return [];
	}

	return [`«${text}»`];
};

const formatArtifactAddedDetails = (
	dto: IProjectTaskHistoryEventDto
): string[] => {
	const artifact = dto.changes.artifact?.after;

	if (!artifact) {
		return [];
	}

	if (artifact.type === 'link') {
		return [`${artifact.title} (${artifact.url})`];
	}

	const name = artifact.original_name || artifact.title;

	return [`${artifact.title} (файл ${name})`];
};

const formatSubtaskSnapshotLine = (
	snapshot: IProjectTaskHistorySubtaskSnapshotDto | null | undefined
) => {
	if (!snapshot) {
		return 'не указано';
	}

	const parts = [
		`«${snapshot.text}»`,
		snapshot.isCompleted ? 'выполнена' : 'не выполнена',
	];

	const assignees = formatNamedList(snapshot.assignees);
	const areas = formatNamedList(snapshot.activity_areas);

	if (assignees !== 'нет') {
		parts.push(`исполнители: ${assignees}`);
	}

	if (areas !== 'нет') {
		parts.push(`сферы: ${areas}`);
	}

	return parts.join('; ');
};

const formatSubtaskHistoryDetails = (
	dto: IProjectTaskHistoryEventDto
): string[] => {
	const change = dto.changes.subtask;

	if (!change) {
		return [];
	}

	if (dto.kind === 'subtask_created') {
		return [formatSubtaskSnapshotLine(change.after)];
	}

	if (dto.kind === 'subtask_deleted') {
		return [formatSubtaskSnapshotLine(change.before)];
	}

	if (dto.kind === 'subtask_updated') {
		return [
			`${formatSubtaskSnapshotLine(change.before)} → ${formatSubtaskSnapshotLine(change.after)}`,
		];
	}

	return [];
};

export const formatTaskHistoryChanges = (
	dto: IProjectTaskHistoryEventDto
): string[] => {
	if (dto.kind === 'comment_added') {
		return formatCommentAddedDetails(dto);
	}

	if (dto.kind === 'artifact_added') {
		return formatArtifactAddedDetails(dto);
	}

	if (
		dto.kind === 'subtask_created' ||
		dto.kind === 'subtask_updated' ||
		dto.kind === 'subtask_deleted'
	) {
		return formatSubtaskHistoryDetails(dto);
	}

	if (dto.kind !== 'updated') {
		return [];
	}

	const keys = Object.keys(dto.changes || {}) as (keyof TProjectTaskHistoryChangesDto)[];

	return keys
		.filter(
			(field) => field !== 'comment' && field !== 'artifact' && field in fieldLabels
		)
		.map((field) => {
			const change = dto.changes[field];

			if (!change) {
				return null;
			}

			return formatFieldChangeLine(field, change.before, change.after);
		})
		.filter((line): line is string => Boolean(line));
};

export const mapHistoryEventToItem = (
	dto: IProjectTaskHistoryEventDto
): ITaskHistoryItem => {
	const details = formatTaskHistoryChanges(dto);

	const headline =
		dto.kind === 'created'
			? 'Карточка создана'
			: dto.kind === 'comment_added'
				? 'Добавлен комментарий'
				: dto.kind === 'artifact_added'
					? 'Добавлен артефакт'
					: dto.kind === 'subtask_created'
						? 'Добавлена подзадача'
						: dto.kind === 'subtask_updated'
							? 'Подзадача изменена'
							: dto.kind === 'subtask_deleted'
								? 'Подзадача удалена'
								: 'Карточка изменена';

	return {
		id: dto.id,
		kind: dto.kind,
		createdAt: formatTaskHistoryDateTime(dto.created_at),
		actorName: dto.actor.name,
		headline,
		details,
	};
};