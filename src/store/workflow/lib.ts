import { resolveActorMemberRole } from '../../pages/Workflow/lib/team-members';
import type { IGroup } from '../student/types';
import type {
	ITaskComment,
	ITaskFormValues,
	ITaskMember,
	ITaskStage,
	ITaskSubtask,
	IWorkflowTask,
} from '../../pages/Workflow/types/tasks';
import type { TTaskActivitySphereId, TTaskStatus } from '../../pages/Workflow/types/tasks';
import type {
	ICreateProjectTaskRequest,
	IProjectTaskBoardCardDto,
	IProjectTaskBoardDto,
	IProjectTaskDashboardDto,
	IProjectTaskDashboardSubtaskDto,
	IProjectTaskDashboardTaskDto,
	IProjectTaskCommentDto,
	IProjectTaskDto,
	IProjectTaskSubtaskDto,
	IUpdateProjectTaskRequest,
	IWorkflowActivityAreaDto,
	IWorkflowTaskStatusDto,
	IWorkflowTeamInfo,
	IWorkflowTeamInfoDto,
} from './types';

export interface IUpdateTaskEditValues {
	title: string;
	description: string;
	status: TTaskStatus;
	assigneeIds: number[];
	activitySphereIds: TTaskActivitySphereId[];
	startAt: string;
	dueAt: string;
}


export const mapTaskStatusCodeToId = (status: TTaskStatus): number | null => {
	switch (status) {
		case 'planned':
			return 1;
		case 'in_progress':
			return 2;
		case 'on_review':
			return 3;
		case 'done':
			return 4;
		case 'archived':
			return 5;
		default:
			return null;
	}
};

export const mapTaskStatusIdToCode = (id: number): TTaskStatus | null => {
	switch (id) {
		case 1:
			return 'planned';
		case 2:
			return 'in_progress';
		case 3:
			return 'on_review';
		case 4:
			return 'done';
		case 5:
			return 'archived';
		default:
			return null;
	}
};

const mapTaskStatusDtoCode = (code: string): TTaskStatus | null => {
	const normalized = code.trim().toLowerCase();

	if (normalized === 'archived' || normalized.includes('архив')) {
		return 'archived';
	}

	return null;
};

export const formatTaskCommentDateTime = (value: string) => {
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

export const mapSubtaskDtoToTaskSubtask = (
	dto: IProjectTaskSubtaskDto
): ITaskSubtask => ({
	id: dto.id,
	title: dto.text,
	assigneeId: dto.assignee_ids[0] ?? null,
	isDone: dto.isCompleted,
	canEdit: dto.can_edit,
	canToggleCompleted: dto.can_toggle_completed,
	canDelete: dto.can_delete,
	authorName: dto.author.full_name,
	createdAt: formatTaskCommentDateTime(dto.created_at),
	completedByName: dto.completed_by?.full_name,
	completedAt: dto.completed_at
		? formatTaskCommentDateTime(dto.completed_at)
		: undefined,
});

export type ITaskCommentAuthorContext = {
	members: ITaskMember[];
	group: IGroup | null;
	mentorIds?: number[];
};

export const mapCommentDtoToTaskComment = (
	dto: IProjectTaskCommentDto,
	context: ITaskCommentAuthorContext
): ITaskComment => {
	const { members, group, mentorIds = [] } = context;

	return {
		id: dto.id,
		author: dto.author.full_name,
		authorId: dto.author.id,
		authorRole: resolveActorMemberRole(
			dto.author.id,
			group,
			members,
			mentorIds
		),
		text: dto.text,
		createdAt: formatTaskCommentDateTime(dto.created_at),
		updatedAt: dto.updated_at
			? formatTaskCommentDateTime(dto.updated_at)
			: undefined,
		isEdited: dto.is_edited,
		canEdit: dto.can_edit,
		canDelete: dto.can_delete,
	};
};

export const mapTaskStatusDtosToOptions = (statuses: IWorkflowTaskStatusDto[]) =>
	statuses
		.map((item) => {
			const id =
				mapTaskStatusIdToCode(item.id) ?? mapTaskStatusDtoCode(item.code);

			if (!id) {
				return null;
			}

			return { id, name: item.code };
		})
		.filter((item): item is { id: TTaskStatus; name: string } => item !== null);

export const mapActivityAreaDtosToSelectOptions = (
	areas: IWorkflowActivityAreaDto[]
) =>
	areas.map((item) => ({
		id: item.id as TTaskActivitySphereId,
		name: item.title,
	}));

export const getActivityAreaTitle = (
	areas: IWorkflowActivityAreaDto[],
	id: TTaskActivitySphereId
) => areas.find((item) => item.id === id)?.title ?? '';

export const getActivityAreaDescription = (
	areas: IWorkflowActivityAreaDto[],
	id: TTaskActivitySphereId
) => areas.find((item) => item.id === id)?.description ?? '';

const mapBoardCardToWorkflowTask = (
	card: IProjectTaskBoardCardDto
): IWorkflowTask => {
	const status = mapTaskStatusIdToCode(card.status_id) ?? 'planned';

	return {
		id: card.id,
		title: card.title,
		description: '',
		stageId: card.stage_id,
		createdById: card.created_by_id,
		status,
		activitySphereIds: card.activity_area_ids as TTaskActivitySphereId[],
		assigneeIds: card.assignee_ids,
		startAt: card.start_date || undefined,
		dueAt: card.due_date || undefined,
		isRequired: card.isRequired,
		commentsCount: card.comments_count,
		artifactsCount: card.artifacts_count,
		subtasksCount: card.subtasks_count,
		completedSubtasksCount: card.completed_subtasks_count,
		descriptionLoaded: false,
		comments: [],
		files: [],
		links: [],
		history: [],
		subtasks: [],
	};
};

const mapDashboardSubtaskDtoToTaskSubtask = (
	dto: IProjectTaskDashboardSubtaskDto
): ITaskSubtask => ({
	id: dto.id,
	title: dto.text,
	assigneeId: null,
	isDone: dto.isCompleted,
	canEdit: false,
	canToggleCompleted: dto.can_toggle_completed,
	canDelete: false,
	completedByName: dto.completed_by?.full_name,
	completedAt: dto.completed_at
		? formatTaskCommentDateTime(dto.completed_at)
		: undefined,
});

export const mapDashboardTaskToWorkflowTask = (
	dto: IProjectTaskDashboardTaskDto
): IWorkflowTask => ({
	...mapBoardCardToWorkflowTask(dto),
	stageTitle: dto.stage_title,
	subtasks: dto.subtasks.map(mapDashboardSubtaskDtoToTaskSubtask),
});

export const mapWorkflowTeamInfoDto = (
	dto: IWorkflowTeamInfoDto
): IWorkflowTeamInfo => ({
	id: dto.id,
	teamId: dto.team_id,
	name: dto.name,
	description: dto.description,
	status: dto.status,
	isCaptain: dto.is_captain,
	hasProject: dto.has_project,
	project: dto.project
		? {
				id: dto.project.id,
				title: dto.project.title,
				applicationKind: dto.project.applicationKind,
				customerType: dto.project.customerType,
				caseDescription: dto.project.caseDescription,
			}
		: null,
	semester: dto.semester,
	studyGroup: dto.study_group
		? {
				id: dto.study_group.id,
				name: dto.study_group.name,
				institute: dto.study_group.institute,
			}
		: null,
	members: dto.members.map((member) => ({
		id: member.id,
		fullName: member.full_name,
		firstName: member.first_name,
		lastName: member.last_name,
		middleName: member.middle_name,
		role: member.role,
		studyGroup: member.study_group,
	})),
	mentors: dto.mentors.map((mentor) => ({
		id: mentor.id,
		fullName: mentor.full_name,
		firstName: mentor.first_name,
		lastName: mentor.last_name,
		middleName: mentor.middle_name,
		email: mentor.email,
		position: mentor.position,
		academicDegree: mentor.academic_degree,
		academicTitle: mentor.academic_title,
	})),
});

export const mapProjectTaskDashboard = (dashboard: IProjectTaskDashboardDto) => ({
	myTasks: dashboard.my_tasks.map(mapDashboardTaskToWorkflowTask),
	teamProgress: dashboard.team_progress,
	stagesProgress: [...dashboard.stages_progress].sort(
		(left, right) => left.position - right.position
	),
	stageSet: dashboard.stage_set,
});

export const mapProjectTaskBoard = (board: IProjectTaskBoardDto) => {
	const stages: ITaskStage[] = [...board.stages]
		.sort((left, right) => left.position - right.position)
		.map((stage) => ({
			id: stage.id,
			title: stage.title,
			shortTitle: stage.title,
			description: stage.description,
			position: stage.position,
		}));

	const tasks = board.stages.flatMap((stage) =>
		stage.tasks.map(mapBoardCardToWorkflowTask)
	);

	return {
		teamSemesterId: board.team_semester_id,
		stageSet: board.stage_set,
		stages,
		tasks,
		outOfSetTasks: board.out_of_set_tasks.map(mapBoardCardToWorkflowTask),
	};
};

export const mapProjectTaskDtoToWorkflowTask = (
	dto: IProjectTaskDto
): IWorkflowTask => {
	const status = mapTaskStatusIdToCode(dto.status_id) ?? 'planned';

	return {
		id: dto.id,
		title: dto.title,
		description: dto.description,
		stageId: dto.stage_id,
		createdById: dto.created_by_id,
		status,
		activitySphereIds: dto.activity_area_ids as TTaskActivitySphereId[],
		assigneeIds: dto.assignee_ids,
		startAt: dto.start_date || undefined,
		dueAt: dto.due_date || undefined,
		isRequired: dto.isRequired,
		descriptionLoaded: true,
		comments: [],
		files: [],
		links: [],
		history: [],
		subtasks: [],
	};
};

export const mapFormValuesToCreateTaskRequest = (
	values: ITaskFormValues
): ICreateProjectTaskRequest => {
	const statusId = mapTaskStatusCodeToId(values.status) ?? 1;
	const body: ICreateProjectTaskRequest = {
		title: values.title.trim(),
		description: values.description.trim(),
		stage_id: values.stageId,
		status_id: statusId,
		activity_area_ids: values.activitySphereIds,
		start_date: values.startAt ? values.startAt : null,
		due_date: values.dueAt ? values.dueAt : null,
	};

	if (values.assigneeIds.length > 0) {
		body.assignee_ids = values.assigneeIds;
	}

	return body;
};

export const mapTaskEditToUpdateRequest = (
	task: IWorkflowTask,
	values: IUpdateTaskEditValues
): IUpdateProjectTaskRequest => {
	const statusId = mapTaskStatusCodeToId(values.status) ?? 1;

	if (task.isRequired) {
		return {
			assignee_ids: values.assigneeIds,
			status_id: statusId,
		};
	}

	return {
		title: values.title.trim(),
		description: values.description.trim(),
		status_id: statusId,
		activity_area_ids: values.activitySphereIds,
		due_date: values.dueAt ? values.dueAt : null,
		start_date: values.startAt ? values.startAt : null,
		assignee_ids: values.assigneeIds,
	};
};

export const mergeProjectTaskDtoIntoWorkflowTask = (
	existing: IWorkflowTask,
	dto: IProjectTaskDto
): IWorkflowTask => {
	const subtasks = existing.subtasks;
	const subtasksCount =
		subtasks.length > 0 ? subtasks.length : existing.subtasksCount;
	const completedSubtasksCount =
		subtasks.length > 0
			? subtasks.filter((item) => item.isDone).length
			: existing.completedSubtasksCount;

	return {
		...mapProjectTaskDtoToWorkflowTask(dto),
		comments: existing.comments,
		files: existing.files,
		links: existing.links,
		history: existing.history,
		subtasks,
		subtasksCount,
		completedSubtasksCount,
		commentsCount: existing.commentsCount,
		artifactsCount: existing.artifactsCount,
		descriptionLoaded: true,
	};
};

export const validateTaskEditValues = (
	task: IWorkflowTask,
	values: IUpdateTaskEditValues
): string | null => {
	const statusId = mapTaskStatusCodeToId(values.status) ?? 1;

	if (!task.isRequired) {
		const title = values.title.trim();

		if (!title) {
			return 'Укажите название задачи';
		}

		if (title.length > 255) {
			return 'Название не длиннее 255 символов';
		}

		if (!values.description.trim()) {
			return 'Укажите описание задачи';
		}

		if (values.activitySphereIds.length === 0) {
			return 'Выберите хотя бы одну сферу';
		}

		if (values.startAt && values.dueAt && values.dueAt < values.startAt) {
			return 'Дата завершения не может быть раньше даты начала';
		}
	}

	if (statusId !== 1 && values.assigneeIds.length === 0) {
		return 'Для этого статуса нужен хотя бы один исполнитель';
	}

	return null;
};