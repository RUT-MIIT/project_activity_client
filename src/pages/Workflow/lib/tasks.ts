import type {
	ITaskMember,
	ITaskStage,
	IWorkflowTask,
	TStageState,
	TTaskStageId,
	TTaskStatus,
} from '../types/tasks';

export const taskStages: ITaskStage[] = [
	{
		id: 1,
		title: 'Анализ проекта, планирование и постановка требований',
		shortTitle: 'Анализ и планирование',
		description:
			'Команда знакомится с задачей, определяет проблему, цели и требования заказчика.',
	},
	{
		id: 2,
		title: 'Исследование и разработка идеи решения',
		shortTitle: 'Исследование и идея',
		description:
			'Сбор информации, анализ существующих решений и формирование концепции.',
	},
	{
		id: 3,
		title: 'Реализация решения',
		shortTitle: 'Реализация',
		description:
			'Практическая работа над проектом и подготовка прототипа или рабочей версии.',
	},
	{
		id: 4,
		title: 'Тестирование и доработка',
		shortTitle: 'Тестирование',
		description: 'Проверка результата, сбор обратной связи и устранение недостатков.',
	},
	{
		id: 5,
		title: 'Подготовка к защите и представление результатов',
		shortTitle: 'Подготовка к защите',
		description: 'Оформление материалов и демонстрация итогов работы.',
	},
];

export const workflowTaskFieldHints = {
	title:
		'Кратко назовите задачу так, чтобы сразу было понятно, какой результат ожидается.',
	description:
		'Опишите суть работы, критерии готовности и важные детали для команды.',
	assignees: 'Выберите участников команды, которые будут выполнять задачу.',
	activitySpheres:
		'Отметьте одну или несколько сфер, к которым относится работа по задаче.',
	status:
		'Укажите состояние задачи: запланирована, в работе, выполнена или в архиве.',
	startAt:
		'Дата, когда команда планирует начать работу. Поле необязательное.',
	dueAt: 'Обязательное поле: крайний срок выполнения задачи.',
	artifactKind: 'Выберите, чем является артефакт: ссылкой или файлом.',
	artifactTitle:
		'Как артефакт будет отображаться в списке для команды.',
	artifactUrl:
		'Укажите адрес артефакта. Ссылка должна быть доступна для просмотра команде без дополнительных ограничений.',
	artifactFile: 'Выберите файл, который команда сможет скачать из карточки задачи.',
} as const;

export const getTaskStatusColor = (
	status: TTaskStatus
): 'grey' | 'blue' | 'yellow' | 'green' | 'red' => {
	switch (status) {
		case 'planned':
			return 'grey';
		case 'in_progress':
			return 'yellow';
		case 'on_review':
			return 'blue';
		case 'done':
			return 'green';
		case 'archived':
			return 'red';
		default:
			return 'grey';
	}
};

export const isTaskArchived = (task: { status: TTaskStatus }) =>
	task.status === 'archived';

export const excludeArchivedTasks = (tasks: IWorkflowTask[]) =>
	tasks.filter((task) => !isTaskArchived(task));

export const getStageStateText = (state: TStageState) => {
	switch (state) {
		case 'not_started':
			return 'Не начат';
		case 'in_progress':
			return 'В работе';
		case 'completed':
			return 'Завершён';
		default:
			return state;
	}
};

export const getStageStateColor = (
	state: TStageState
): 'grey' | 'yellow' | 'green' => {
	switch (state) {
		case 'not_started':
			return 'grey';
		case 'in_progress':
			return 'yellow';
		case 'completed':
			return 'green';
		default:
			return 'grey';
	}
};

export const formatTaskDate = (value?: string) => {
	if (!value) {
		return '';
	}

	const [year, month, day] = value.split('-');

	return `${day}.${month}.${year}`;
};

export const formatTaskCardPeriod = (startAt?: string, dueAt?: string) => {
	if (startAt && dueAt) {
		return `с ${formatTaskDate(startAt)} до ${formatTaskDate(dueAt)}`;
	}

	if (dueAt) {
		return `до ${formatTaskDate(dueAt)}`;
	}

	if (startAt) {
		return `с ${formatTaskDate(startAt)}`;
	}

	return '';
};

export const getTaskAssignees = (
	task: IWorkflowTask,
	members: ITaskMember[]
) => {
	return members.filter((member) => task.assigneeIds.includes(member.id));
};

export const getMemberNameParts = (fullName: string) => {
	const [lastName = '', firstName = ''] = fullName.split(' ');

	return { firstName, lastName };
};

export const getStageTasks = (
	tasks: IWorkflowTask[],
	stageId: TTaskStageId
) => {
	return tasks.filter((task) => task.stageId === stageId);
};

export const getStageProgress = (
	tasks: IWorkflowTask[],
	stageId: TTaskStageId
) => {
	const list = excludeArchivedTasks(getStageTasks(tasks, stageId));
	const total = list.length;
	const done = list.filter((task) => task.status === 'done').length;
	const inProgress = list.filter((task) => task.status === 'in_progress').length;
	const planned = list.filter((task) => task.status === 'planned').length;
	const state: TStageState =
		total === 0 ? 'not_started' : done === total ? 'completed' : 'in_progress';

	return {
		total,
		done,
		inProgress,
		planned,
		percent: total === 0 ? 0 : Math.round((done / total) * 100),
		state,
	};
};

export const getOverallTaskProgress = (tasks: IWorkflowTask[]) => {
	const active = excludeArchivedTasks(tasks);
	const total = active.length;
	const done = active.filter((task) => task.status === 'done').length;

	return {
		total,
		done,
		percent: total === 0 ? 0 : Math.round((done / total) * 100),
	};
};

export const getTaskBoardStats = (tasks: IWorkflowTask[]) => {
	const active = excludeArchivedTasks(tasks);

	return {
		total: active.length,
		done: active.filter((task) => task.status === 'done').length,
		inProgress: active.filter((task) => task.status === 'in_progress').length,
		onReview: active.filter((task) => task.status === 'on_review').length,
		planned: active.filter((task) => task.status === 'planned').length,
	};
};

export const getCurrentStage = (tasks: IWorkflowTask[]) => {
	const inProgress = taskStages.find(
		(stage) => getStageProgress(tasks, stage.id).state === 'in_progress'
	);

	if (inProgress) {
		return inProgress;
	}

	const notStarted = taskStages.find(
		(stage) => getStageProgress(tasks, stage.id).state === 'not_started'
	);

	return notStarted || taskStages[taskStages.length - 1];
};

export const getMemberTasks = (tasks: IWorkflowTask[], memberId: number) => {
	return tasks.filter((task) => task.assigneeIds.includes(memberId));
};

export const getMemberProgress = (tasks: IWorkflowTask[], memberId: number) => {
	return getOverallTaskProgress(getMemberTasks(tasks, memberId));
};

export interface IMemberUploadedArtifact {
	taskId: number;
	taskTitle: string;
	file: IWorkflowTask['files'][number];
}

export const getMemberUploadedArtifacts = (
	tasks: IWorkflowTask[],
	memberId: number,
	memberFullName: string
): IMemberUploadedArtifact[] => {
	return getMemberTasks(tasks, memberId)
		.flatMap((task) =>
			task.files
				.filter((file) => file.author === memberFullName)
				.map((file) => ({
					taskId: task.id,
					taskTitle: task.title,
					file,
				}))
		);
};

const statusOrder: Record<TTaskStatus, number> = {
	in_progress: 0,
	on_review: 1,
	planned: 2,
	done: 3,
	archived: 4,
};

export const getPreviewTasks = (tasks: IWorkflowTask[], limit = 4) => {
	return [...tasks]
		.sort((a, b) => statusOrder[a.status] - statusOrder[b.status])
		.slice(0, limit);
};

export const createHistoryItem = (headline: string, id: number) => {
	const now = new Date();
	const day = String(now.getDate()).padStart(2, '0');
	const month = String(now.getMonth() + 1).padStart(2, '0');

	return {
		id,
		kind: 'updated' as const,
		createdAt: `${day}.${month}.${now.getFullYear()}`,
		actorName: '',
		headline,
		details: [] as string[],
	};
};