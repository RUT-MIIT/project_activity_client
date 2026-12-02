import type { Snapshot } from '@quickdrawjs/react';

import type { IWorkflowTask } from '../../pages/Workflow/types/tasks';

export interface IWorkflowTaskStatusDto {
	id: number;
	code: string;
}

export interface IWorkflowActivityAreaDto {
	id: number;
	title: string;
	description: string;
}

export interface IProjectTaskDto {
	id: number;
	team_semester_id: number;
	created_by_id: number;
	title: string;
	description: string;
	stage_id: number;
	status_id: number;
	assignee_ids: number[];
	activity_area_ids: number[];
	start_date: string | null;
	due_date: string;
	isRequired: boolean;
}

export interface ICreateProjectTaskRequest {
	title: string;
	description: string;
	stage_id: number;
	status_id: number;
	assignee_ids?: number[];
	activity_area_ids: number[];
	start_date?: string | null;
	due_date: string;
}

export interface IWorkflowTeamSemesterDto {
	id: number;
}

export interface IWorkflowStore {
	isLoadingBoard: boolean;
	isSavingBoard: boolean;
	isLoadingReference: boolean;
	isLoadingTasks: boolean;
	isCreatingTask: boolean;
	taskStatuses: IWorkflowTaskStatusDto[];
	activityAreas: IWorkflowActivityAreaDto[];
	tasks: IWorkflowTask[];
	teamSemesterId: number | null;
	tasksLoaded: boolean;
	tasksError: string | null;
	error: string | null;
	referenceLoaded: boolean;
}

export interface ITeamBoardResponse {
	snapshot: Snapshot;
}

export interface IPutTeamBoardRequest {
	snapshot: Snapshot;
	semesterId?: number | null;
}

export interface IWorkflowReferenceResponse {
	taskStatuses: IWorkflowTaskStatusDto[];
	activityAreas: IWorkflowActivityAreaDto[];
}

export interface IWorkflowTasksResponse {
	teamSemesterId: number;
	tasks: IWorkflowTask[];
}