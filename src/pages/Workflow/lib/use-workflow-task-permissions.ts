import { useMemo } from 'react';

import { useSelector } from '../../../store/store';
import { selectWorkflowTeamInfo } from '../../../store/workflow/selectors';
import {
	canCreateSubtasksForTask,
	canManageSubtaskStructure,
	canManageTeamTasks,
	canMoveTaskBetweenStages,
	canToggleSubtaskCompleted,
	getWorkflowTaskManagerRole,
} from './task-permissions';

export const useWorkflowTaskPermissions = (task?: {
	assigneeIds: number[];
	createdById?: number | null;
	isRequired?: boolean;
}) => {
	const group = useSelector((state) => state.student.group);
	const user = useSelector((state) => state.user.user);
	const teamInfo = useSelector(selectWorkflowTeamInfo);

	return useMemo(
		() => ({
			canManageTasks: canManageTeamTasks(group, user, teamInfo),
			canMoveTaskStage: task
				? canMoveTaskBetweenStages(task, group, user, teamInfo)
				: canMoveTaskBetweenStages({ isRequired: false }, group, user, teamInfo),
			managerRole: getWorkflowTaskManagerRole(group, user, teamInfo),
			canCreateSubtasks: task
				? canCreateSubtasksForTask(group, user, task, teamInfo)
				: false,
			canManageSubtaskStructure: task
				? canManageSubtaskStructure(task)
				: true,
			canToggleSubtaskCompleted: (subtask?: { canToggleCompleted?: boolean }) =>
				task
					? canToggleSubtaskCompleted(group, user, task, subtask, teamInfo)
					: false,
			userId: user?.id,
		}),
		[group, user, teamInfo, task]
	);
};