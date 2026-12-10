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

export const selectWorkflowStages = (state: TRootState) => state.workflow.stages;

export const selectWorkflowStageSet = (state: TRootState) => state.workflow.stageSet;

export const selectWorkflowOutOfSetTasks = (state: TRootState) =>
	state.workflow.outOfSetTasks;

export const selectWorkflowTasksLoaded = (state: TRootState) =>
	state.workflow.tasksLoaded;

export const selectWorkflowDashboardLoading = (state: TRootState) =>
	state.workflow.isLoadingDashboard;

export const selectWorkflowDashboardLoaded = (state: TRootState) =>
	state.workflow.dashboardLoaded;

export const selectWorkflowDashboardError = (state: TRootState) =>
	state.workflow.dashboardError;

export const selectWorkflowDashboardMyTasks = (state: TRootState) =>
	state.workflow.dashboardMyTasks;

export const selectWorkflowDashboardTeamProgress = (state: TRootState) =>
	state.workflow.dashboardTeamProgress;

export const selectWorkflowDashboardStagesProgress = (state: TRootState) =>
	state.workflow.dashboardStagesProgress;

export const selectWorkflowTeamArtifacts = (state: TRootState) =>
	state.workflow.teamArtifacts;

export const selectWorkflowTeamArtifactsLoading = (state: TRootState) =>
	state.workflow.isLoadingTeamArtifacts;

export const selectWorkflowTeamArtifactsLoaded = (state: TRootState) =>
	state.workflow.teamArtifactsLoaded;

export const selectWorkflowTeamArtifactsError = (state: TRootState) =>
	state.workflow.teamArtifactsError;

export const selectWorkflowRecentTeamArtifacts = (state: TRootState) =>
	state.workflow.recentTeamArtifacts;

export const selectWorkflowRecentTeamArtifactsLoading = (state: TRootState) =>
	state.workflow.isLoadingRecentTeamArtifacts;

export const selectWorkflowRecentTeamArtifactsLoaded = (state: TRootState) =>
	state.workflow.recentTeamArtifactsLoaded;

export const selectWorkflowTeamActivity = (state: TRootState) =>
	state.workflow.teamActivity;

export const selectWorkflowTeamActivityLoading = (state: TRootState) =>
	state.workflow.isLoadingTeamActivity;

export const selectWorkflowTeamActivityLoaded = (state: TRootState) =>
	state.workflow.teamActivityLoaded;

export const selectWorkflowTeamActivityError = (state: TRootState) =>
	state.workflow.teamActivityError;

export const selectWorkflowTeamInfo = (state: TRootState) =>
	state.workflow.teamInfo;

export const selectWorkflowTeamInfoLoading = (state: TRootState) =>
	state.workflow.isLoadingTeamInfo;

export const selectWorkflowTeamInfoLoaded = (state: TRootState) =>
	state.workflow.teamInfoLoaded;

export const selectWorkflowTeamInfoError = (state: TRootState) =>
	state.workflow.teamInfoError;

export const selectWorkflowTeamProject = (state: TRootState) =>
	state.workflow.teamProject;

export const selectWorkflowTeamProjectLoading = (state: TRootState) =>
	state.workflow.isLoadingTeamProject;

export const selectWorkflowTeamProjectLoaded = (state: TRootState) =>
	state.workflow.teamProjectLoaded;

export const selectWorkflowTeamProjectError = (state: TRootState) =>
	state.workflow.teamProjectError;

export const selectWorkflowMemberInfo = (state: TRootState) =>
	state.workflow.memberInfo;

export const selectWorkflowMemberInfoLoading = (state: TRootState) =>
	state.workflow.isLoadingMemberInfo;

export const selectWorkflowMemberInfoError = (state: TRootState) =>
	state.workflow.memberInfoError;

export const selectWorkflowMemberInfoMemberId = (state: TRootState) =>
	state.workflow.memberInfoMemberId;

export const selectWorkflowRecentTeamArtifactsError = (state: TRootState) =>
	state.workflow.recentTeamArtifactsError;

export const selectWorkflowIsUpdatingTask = (state: TRootState) =>
	state.workflow.isUpdatingTask;

export const selectWorkflowTaskCommentsLoading = (state: TRootState) =>
	state.workflow.isLoadingTaskComments;

export const selectWorkflowTaskCommentSaving = (state: TRootState) =>
	state.workflow.isSavingTaskComment;

export const selectWorkflowTaskCommentsError = (state: TRootState) =>
	state.workflow.taskCommentsError;

export const selectWorkflowTaskHistoryNextUrl = (state: TRootState) =>
	state.workflow.taskHistoryNextUrl;

export const selectWorkflowTaskHistoryLoadingMore = (state: TRootState) =>
	state.workflow.isLoadingMoreTaskHistory;