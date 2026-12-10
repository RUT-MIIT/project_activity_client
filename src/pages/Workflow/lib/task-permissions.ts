import type { IGroup } from '../../../store/student/types';
import type { IUser } from '../../../store/user/types';
import type { IWorkflowTeamInfo } from '../../../store/workflow/types';
import type { TTaskStatus } from '../types/tasks';

import { EROLES } from '../../../shared/utils/roles';

export type TWorkflowTaskManagerRole = 'captain' | 'mentor';

export const isWorkflowStaffUser = (user: IUser | null | undefined) =>
	user?.role === EROLES.ADMIN || user?.role === EROLES.CPDS;

export const isAssignedTeamMentor = (
	group: IGroup | null | undefined,
	userId: number | undefined
) => Boolean(userId && group?.mentors?.some((mentor) => mentor.id === userId));

export const isWorkflowTeamSemesterMentor = (
	userId: number | undefined,
	teamInfo: IWorkflowTeamInfo | null | undefined
) => Boolean(userId && teamInfo?.mentors?.some((mentor) => mentor.id === userId));

const isWorkflowContextMentor = (
	group: IGroup | null | undefined,
	userId: number | undefined,
	teamInfo?: IWorkflowTeamInfo | null
) =>
	isAssignedTeamMentor(group, userId) ||
	isWorkflowTeamSemesterMentor(userId, teamInfo);

export const isTeamCaptain = (group: IGroup | null | undefined) =>
	Boolean(group?.my_team?.is_captain);

export const canManageTeamTasks = (
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	teamInfo?: IWorkflowTeamInfo | null
) =>
	isWorkflowStaffUser(user) ||
	isTeamCaptain(group) ||
	isWorkflowContextMentor(group, user?.id, teamInfo);

export const getWorkflowTaskManagerRole = (
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	teamInfo?: IWorkflowTeamInfo | null
): TWorkflowTaskManagerRole | null => {
	if (isWorkflowStaffUser(user) || isWorkflowContextMentor(group, user?.id, teamInfo)) {
		return 'mentor';
	}

	if (isTeamCaptain(group)) {
		return 'captain';
	}

	return null;
};

export const isTaskAuthor = (
	task: { createdById?: number | null },
	userId: number | undefined
) => Boolean(userId && task.createdById != null && task.createdById === userId);

export const isMainTaskAssignee = (
	task: { assigneeIds: number[] },
	userId: number | undefined
) => Boolean(userId && task.assigneeIds.includes(userId));

export const canMoveTaskBetweenStages = (
	task: { isRequired?: boolean },
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	teamInfo?: IWorkflowTeamInfo | null
) => !task.isRequired && canManageTeamTasks(group, user, teamInfo);

export const canCreateSubtasksForTask = (
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	task: { assigneeIds: number[]; isRequired?: boolean },
	teamInfo?: IWorkflowTeamInfo | null
) => {
	if (task.isRequired) {
		return false;
	}

	return (
		isWorkflowStaffUser(user) ||
		isWorkflowContextMentor(group, user?.id, teamInfo) ||
		isTeamCaptain(group) ||
		isMainTaskAssignee(task, user?.id)
	);
};

/** Создание, правка текста и удаление подзадач (не чекбокс «выполнено»). */
export const canManageSubtaskStructure = (task: { isRequired?: boolean }) =>
	!task.isRequired;

const canToggleSubtaskCompletedByRole = (
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	task: { assigneeIds: number[]; isRequired?: boolean },
	teamInfo?: IWorkflowTeamInfo | null
) => {
	if (task.isRequired) {
		return (
			isTeamCaptain(group) || isMainTaskAssignee(task, user?.id)
		);
	}

	return (
		isWorkflowStaffUser(user) ||
		isWorkflowContextMentor(group, user?.id, teamInfo) ||
		isTeamCaptain(group) ||
		isMainTaskAssignee(task, user?.id)
	);
};

/** Отметка подзадачи выполненной / снятие отметки. */
export const canToggleSubtaskCompleted = (
	group: IGroup | null | undefined,
	user: IUser | null | undefined,
	task: { assigneeIds: number[]; isRequired?: boolean },
	subtask?: { canToggleCompleted?: boolean },
	teamInfo?: IWorkflowTeamInfo | null
) => {
	if (subtask?.canToggleCompleted != null) {
		return subtask.canToggleCompleted;
	}

	return canToggleSubtaskCompletedByRole(group, user, task, teamInfo);
};

type TStatusOption = { id: TTaskStatus; name: string };

export const filterTaskStatusOptionsForCreate = (options: TStatusOption[]) =>
	options.filter(
		(option) => option.id === 'planned' || option.id === 'in_progress'
	);

export const filterTaskStatusOptionsForEdit = (
	options: TStatusOption[],
	managerRole: TWorkflowTaskManagerRole | null,
	currentStatus: TTaskStatus,
	isRequired = false
): TStatusOption[] => {
	if (!managerRole) {
		return [];
	}

	let filtered: TStatusOption[];

	if (managerRole === 'mentor') {
		filtered = options;
	} else if (currentStatus === 'done') {
		filtered = options.filter((option) => option.id === 'done');
	} else {
		filtered = options.filter((option) => option.id !== 'done');
	}

	if (isRequired) {
		filtered = filtered.filter((option) => option.id !== 'archived');
	}

	return filtered;
};