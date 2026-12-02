import type { TTaskActivitySphereId, TTaskStatus } from '../../pages/Workflow/types/tasks';
import type { TRootState } from '../store';

import { createSelector } from 'reselect';

import {
	getActivityAreaDescription,
	getActivityAreaTitle,
	mapActivityAreaDtosToSelectOptions,
	mapTaskStatusDtosToOptions,
} from './lib';

const selectWorkflowState = (state: TRootState) => state.workflow;

export const selectWorkflowTaskStatuses = createSelector(
	selectWorkflowState,
	(workflow) => workflow.taskStatuses
);

export const selectWorkflowActivityAreas = createSelector(
	selectWorkflowState,
	(workflow) => workflow.activityAreas
);

export const selectWorkflowTaskStatusOptions = createSelector(
	selectWorkflowTaskStatuses,
	(statuses) => mapTaskStatusDtosToOptions(statuses)
);

export const selectWorkflowActivitySphereOptions = createSelector(
	selectWorkflowActivityAreas,
	(areas) => mapActivityAreaDtosToSelectOptions(areas)
);

export const selectWorkflowExpertiseAreaCards = createSelector(
	selectWorkflowActivityAreas,
	(areas) =>
		areas.map((item) => ({
			id: item.id as TTaskActivitySphereId,
			title: item.title,
			description: item.description,
		}))
);

export const selectWorkflowActivitySphereTitle = (
	state: TRootState,
	sphereId: TTaskActivitySphereId
) => {
	return getActivityAreaTitle(selectWorkflowActivityAreas(state), sphereId);
};

export const selectWorkflowActivitySphereDescription = (
	state: TRootState,
	sphereId: TTaskActivitySphereId
) => {
	return getActivityAreaDescription(
		selectWorkflowActivityAreas(state),
		sphereId
	);
};

export const selectWorkflowTaskStatusLabel = (
	state: TRootState,
	status: TTaskStatus
) =>
	selectWorkflowTaskStatusOptions(state).find((item) => item.id === status)?.name ??
	status;

export const selectWorkflowTasks = (state: TRootState) => state.workflow.tasks;

export const selectWorkflowTasksLoading = (state: TRootState) =>
	state.workflow.isLoadingTasks;

export const selectWorkflowTasksError = (state: TRootState) =>
	state.workflow.tasksError;