import type { ITeamActivityEventDto } from '../../../store/workflow/types';
import type { IWorkflowTeamActivityFeedItem } from '../../../store/workflow/types';

import { formatTaskHistoryDateTime } from './task-history';

const quote = (value: string) => `«${value}»`;

export const formatTeamActivityFeedText = (event: ITeamActivityEventDto) => {
	const taskTitle = quote(event.task.title);

	switch (event.kind) {
		case 'created':
			return `создал задачу ${taskTitle}`;
		case 'comment_added':
			return `оставил комментарий к задаче ${taskTitle}`;
		case 'artifact_added': {
			const artifact = event.changes.artifact?.after;

			if (artifact?.type === 'file') {
				const fileName = artifact.original_name || artifact.title;

				return `загрузил файл ${quote(fileName)}`;
			}

			if (artifact?.title) {
				return `добавил ссылку ${quote(artifact.title)} к задаче ${taskTitle}`;
			}

			return `добавил артефакт к задаче ${taskTitle}`;
		}
		case 'subtask_created':
			return `добавил подзадачу в задаче ${taskTitle}`;
		case 'subtask_updated':
			return `изменил подзадачу в задаче ${taskTitle}`;
		case 'subtask_deleted':
			return `удалил подзадачу в задаче ${taskTitle}`;
		case 'updated': {
			const statusAfter = event.changes.status?.after?.name?.toLowerCase() ?? '';

			if (statusAfter.includes('выполн')) {
				return `выполнил задачу ${taskTitle}`;
			}

			if (statusAfter.includes('работ')) {
				return `взял в работу задачу ${taskTitle}`;
			}

			if (statusAfter.includes('провер')) {
				return `отправил на проверку задачу ${taskTitle}`;
			}

			if (statusAfter.includes('архив')) {
				return `перенёс в архив задачу ${taskTitle}`;
			}

			return `изменил задачу ${taskTitle}`;
		}
		default:
			return `обновил задачу ${taskTitle}`;
	}
};

export const mapTeamActivityEventToFeedItem = (
	event: ITeamActivityEventDto
): IWorkflowTeamActivityFeedItem => ({
	id: event.id,
	actorId: event.actor.id,
	actorName: event.actor.name,
	text: formatTeamActivityFeedText(event),
	createdAt: formatTaskHistoryDateTime(event.created_at),
	taskId: event.task.id,
	taskTitle: event.task.title,
});