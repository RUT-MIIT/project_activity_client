import type { Snapshot } from '@quickdrawjs/react';

import type { ITaskStage, IWorkflowTask } from '../../pages/Workflow/types/tasks';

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
	created_by_id: number | null;
	title: string;
	description: string;
	stage_id: number;
	status_id: number;
	assignee_ids: number[];
	activity_area_ids: number[];
	start_date: string | null;
	due_date: string | null;
	isRequired: boolean;
}

export interface IProjectTaskBoardCardDto {
	id: number;
	stage_id: number;
	status_id: number;
	created_by_id: number | null;
	title: string;
	start_date: string | null;
	due_date: string | null;
	isRequired: boolean;
	assignee_ids: number[];
	activity_area_ids: number[];
	comments_count: number;
	artifacts_count: number;
	subtasks_count: number;
	completed_subtasks_count: number;
}

export interface IProjectTaskBoardStageDto {
	id: number;
	title: string;
	description: string;
	position: number;
	tasks: IProjectTaskBoardCardDto[];
}

export interface IProjectTaskStageSetDto {
	id: number;
	title: string;
}

export interface IProjectTaskBoardDto {
	team_semester_id: number;
	stage_set: IProjectTaskStageSetDto | null;
	stages: IProjectTaskBoardStageDto[];
	out_of_set_tasks: IProjectTaskBoardCardDto[];
}

export interface IProjectTaskDashboardSubtaskDto {
	id: number;
	text: string;
	isCompleted: boolean;
	completed_by: IProjectTaskPersonDto | null;
	completed_at: string | null;
	can_toggle_completed: boolean;
}

export interface IProjectTaskDashboardTaskDto {
	id: number;
	stage_id: number;
	stage_title: string;
	status_id: number;
	created_by_id: number | null;
	title: string;
	start_date: string | null;
	due_date: string | null;
	isRequired: boolean;
	assignee_ids: number[];
	activity_area_ids: number[];
	comments_count: number;
	artifacts_count: number;
	subtasks_count: number;
	completed_subtasks_count: number;
	subtasks: IProjectTaskDashboardSubtaskDto[];
}

export interface IProjectTaskDashboardProgressDto {
	total_tasks: number;
	completed_tasks: number;
	progress_percent: number;
}

export interface IProjectTaskDashboardStageProgressDto {
	id: number;
	title: string;
	position: number;
	total_tasks: number;
	completed_tasks: number;
	progress_percent: number;
}

export interface IProjectTaskDashboardDto {
	team_semester_id: number;
	stage_set: IProjectTaskStageSetDto | null;
	my_tasks: IProjectTaskDashboardTaskDto[];
	team_progress: IProjectTaskDashboardProgressDto;
	stages_progress: IProjectTaskDashboardStageProgressDto[];
}

export interface ICreateProjectTaskRequest {
	title: string;
	description: string;
	stage_id: number;
	status_id: number;
	assignee_ids?: number[];
	activity_area_ids: number[];
	start_date?: string | null;
	due_date?: string | null;
}

export interface IProjectTaskCommentAuthorDto {
	id: number;
	first_name: string;
	last_name: string;
	full_name: string;
}

export interface IProjectTaskCommentDto {
	id: number;
	task_id: number;
	text: string;
	author: IProjectTaskCommentAuthorDto;
	created_at: string;
	updated_at: string | null;
	is_edited: boolean;
	can_edit: boolean;
	can_delete: boolean;
}

export interface IUpdateProjectTaskRequest {
	title?: string;
	description?: string;
	status_id?: number;
	assignee_ids?: number[];
	activity_area_ids?: number[];
	start_date?: string | null;
	due_date?: string | null;
}

export interface IProjectTaskPersonDto {
	id: number;
	first_name: string;
	last_name: string;
	full_name: string;
}

export interface IProjectTaskSubtaskDto {
	id: number;
	task_id: number;
	text: string;
	isCompleted: boolean;
	completed_by: IProjectTaskPersonDto | null;
	completed_at: string | null;
	assignee_ids: number[];
	activity_area_ids: number[];
	author: IProjectTaskPersonDto;
	created_at: string;
	updated_at: string | null;
	can_edit: boolean;
	can_delete: boolean;
	can_toggle_completed?: boolean;
}

export interface ICreateProjectTaskSubtaskRequest {
	text: string;
	assignee_ids?: number[];
	activity_area_ids?: number[];
}

export interface IUpdateProjectTaskSubtaskRequest {
	text?: string;
	isCompleted?: boolean;
	assignee_ids?: number[];
	activity_area_ids?: number[];
}

export interface IProjectTaskHistoryNamedValueDto {
	id: number;
	name: string;
}

export interface IProjectTaskHistoryFieldChangeDto<T = unknown> {
	before: T | null;
	after: T | null;
}

export type TProjectTaskHistoryChangesDto = Partial<{
	title: IProjectTaskHistoryFieldChangeDto<string>;
	description: IProjectTaskHistoryFieldChangeDto<string>;
	start_date: IProjectTaskHistoryFieldChangeDto<string | null>;
	due_date: IProjectTaskHistoryFieldChangeDto<string | null>;
	stage: IProjectTaskHistoryFieldChangeDto<IProjectTaskHistoryNamedValueDto | null>;
	status: IProjectTaskHistoryFieldChangeDto<IProjectTaskHistoryNamedValueDto | null>;
	assignees: IProjectTaskHistoryFieldChangeDto<IProjectTaskHistoryNamedValueDto[]>;
	activity_areas: IProjectTaskHistoryFieldChangeDto<
		IProjectTaskHistoryNamedValueDto[]
	>;
	comment: IProjectTaskHistoryFieldChangeDto<{
		id: number;
		text: string;
	} | null>;
	artifact: IProjectTaskHistoryFieldChangeDto<IProjectTaskHistoryArtifactValueDto | null>;
	subtask: IProjectTaskHistoryFieldChangeDto<IProjectTaskHistorySubtaskSnapshotDto | null>;
}>;

export interface IProjectTaskHistorySubtaskSnapshotDto {
	id: number;
	text: string;
	isCompleted: boolean;
	assignees: IProjectTaskHistoryNamedValueDto[];
	activity_areas: IProjectTaskHistoryNamedValueDto[];
}

export interface IProjectTaskArtifactAuthorDto {
	id: number;
	first_name: string;
	last_name: string;
	full_name: string;
}

export interface IProjectTaskArtifactDto {
	id: number;
	task_id: number;
	title: string;
	type: 'link' | 'file';
	url: string;
	original_name: string | null;
	mime_type: string | null;
	size: number | null;
	author: IProjectTaskArtifactAuthorDto;
	created_at: string;
}

export interface IProjectTeamArtifactTaskDto {
	id: number;
	title: string;
}

export interface IProjectTeamArtifactDto {
	id: number;
	title: string;
	type: 'link' | 'file';
	url: string;
	original_name: string | null;
	mime_type: string | null;
	size: number | null;
	author: IProjectTaskArtifactAuthorDto;
	task: IProjectTeamArtifactTaskDto;
	created_at: string;
}

export interface IWorkflowTeamArtifact {
	id: number;
	type: 'link' | 'file';
	title: string;
	url: string;
	originalName?: string;
	sizeLabel: string;
	uploadedAt: string;
	authorId: number;
	authorFullName: string;
	taskId: number;
	taskTitle: string;
}

export interface ICreateProjectTaskArtifactLinkRequest {
	type: 'link';
	title: string;
	url: string;
}

export interface IProjectTaskHistoryArtifactValueDto {
	id: number;
	title: string;
	type: 'link' | 'file';
	url: string;
	original_name: string | null;
}

export interface IProjectTaskHistoryEventDto {
	id: number;
	kind:
		| 'created'
		| 'updated'
		| 'comment_added'
		| 'artifact_added'
		| 'subtask_created'
		| 'subtask_updated'
		| 'subtask_deleted';
	created_at: string;
	actor: {
		id: number;
		name: string;
	};
	changes: TProjectTaskHistoryChangesDto;
}

export interface IProjectTaskHistoryPageDto {
	next: string | null;
	previous: string | null;
	results: IProjectTaskHistoryEventDto[];
}

export interface ITeamActivityEventDto extends IProjectTaskHistoryEventDto {
	task: {
		id: number;
		title: string;
	};
}

export interface ITeamActivityPageDto {
	next: string | null;
	previous: string | null;
	results: ITeamActivityEventDto[];
}

export interface IWorkflowTeamActivityFeedItem {
	id: number;
	actorId: number;
	actorName: string;
	text: string;
	createdAt: string;
	taskId: number;
	taskTitle: string;
}

export interface IWorkflowTeamInfoProjectDto {
	id: number;
	title: string;
	applicationKind: string;
	customerType: string;
	caseDescription: string;
}

export interface IWorkflowTeamInfoSemesterDto {
	id: number;
	code: string;
	name: string;
}

export interface IWorkflowTeamInfoInstituteDto {
	code: string;
	name: string;
}

export interface IWorkflowTeamInfoStudyGroupDto {
	id: number;
	name: string;
	institute?: IWorkflowTeamInfoInstituteDto;
}

export interface IWorkflowTeamMemberDto {
	id: number;
	full_name: string;
	first_name: string;
	last_name: string;
	middle_name: string | null;
	role: string;
	study_group: { id: number; name: string } | null;
}

export interface IWorkflowTeamMentorDto {
	id: number;
	full_name: string;
	first_name: string;
	last_name: string;
	middle_name: string | null;
	email: string;
	position: string | null;
	academic_degree: string | null;
	academic_title: string | null;
}

export interface IWorkflowTeamInfoDto {
	id: number;
	team_id: number;
	name: string;
	description: string;
	status: string;
	is_captain: boolean;
	has_project: boolean;
	project: IWorkflowTeamInfoProjectDto | null;
	semester: IWorkflowTeamInfoSemesterDto;
	study_group: IWorkflowTeamInfoStudyGroupDto | null;
	members: IWorkflowTeamMemberDto[];
	mentors: IWorkflowTeamMentorDto[];
}

export interface IWorkflowTeamInfoProject {
	id: number;
	title: string;
	applicationKind: string;
	customerType: string;
	caseDescription: string;
}

export interface IWorkflowTeamInfoMember {
	id: number;
	fullName: string;
	firstName: string;
	lastName: string;
	middleName: string | null;
	role: string;
	studyGroup: { id: number; name: string } | null;
}

export interface IWorkflowTeamInfoMentor {
	id: number;
	fullName: string;
	firstName: string;
	lastName: string;
	middleName: string | null;
	email: string;
	position: string | null;
	academicDegree: string | null;
	academicTitle: string | null;
}

export interface ITeamSemesterProjectDto {
	id: number;
	title: string;
	company: string;
	application_kind?: string;
	applicationKind?: string;
	case_description?: string;
	caseDescription?: string;
	goal?: string;
	barrier?: string;
	existing_solutions?: string;
	context?: string;
	project_level?: string;
	problem_holder?: string;
	stakeholders?: string;
	recommended_tools?: string;
	experts?: string;
	is_competitive_selection?: boolean;
	is_continuing?: boolean;
	isCompetitiveSelection?: boolean;
	isContinuing?: boolean;
}

export interface IWorkflowTeamProject {
	id: number;
	title: string;
	company: string;
	applicationKind: string;
	caseDescription: string;
	goal: string;
	barrier: string;
	existingSolutions: string;
	context: string;
	projectLevel: string;
	problemHolder: string;
	stakeholders: string;
	recommendedTools: string;
	experts: string;
	isCompetitiveSelection: boolean;
	isContinuing: boolean;
}

export interface IWorkflowMemberCommentDto {
	id: number;
	text: string;
	author: IProjectTaskCommentAuthorDto;
	task: IProjectTeamArtifactTaskDto;
	created_at: string;
	updated_at: string | null;
	is_edited: boolean;
}

export interface IWorkflowMemberInfoDto {
	team_semester_id: number;
	member: IWorkflowTeamMemberDto;
	progress: IProjectTaskDashboardProgressDto;
	tasks: IProjectTaskDashboardTaskDto[];
	artifacts_total: number;
	artifacts: IProjectTeamArtifactDto[];
	comments_total: number;
	comments: IWorkflowMemberCommentDto[];
}

export interface IWorkflowMemberInfo {
	teamSemesterId: number;
	member: IWorkflowTeamInfoMember;
	progress: IProjectTaskDashboardProgressDto;
	tasks: IWorkflowTask[];
	artifactsTotal: number;
	artifacts: IWorkflowTeamArtifact[];
	commentsTotal: number;
}

export interface IWorkflowTeamInfo {
	id: number;
	teamId: number;
	name: string;
	description: string;
	status: string;
	isCaptain: boolean;
	hasProject: boolean;
	project: IWorkflowTeamInfoProject | null;
	semester: IWorkflowTeamInfoSemesterDto;
	studyGroup: {
		id: number;
		name: string;
		institute?: IWorkflowTeamInfoInstituteDto;
	} | null;
	members: IWorkflowTeamInfoMember[];
	mentors: IWorkflowTeamInfoMentor[];
}

export interface IWorkflowStore {
	isLoadingBoard: boolean;
	isSavingBoard: boolean;
	isLoadingReference: boolean;
	isLoadingTasks: boolean;
	isCreatingTask: boolean;
	isUpdatingTask: boolean;
	isLoadingTaskComments: boolean;
	isSavingTaskComment: boolean;
	isLoadingTaskSubtasks: boolean;
	isCreatingTaskSubtask: boolean;
	isSavingTaskSubtask: boolean;
	isLoadingTaskArtifacts: boolean;
	isSavingTaskArtifact: boolean;
	isLoadingTaskHistory: boolean;
	isLoadingMoreTaskHistory: boolean;
	taskHistoryNextUrl: string | null;
	taskHistoryPreviousUrl: string | null;
	taskHistoryForTaskId: number | null;
	taskCommentsError: string | null;
	taskSubtasksError: string | null;
	taskHistoryError: string | null;
	taskStatuses: IWorkflowTaskStatusDto[];
	activityAreas: IWorkflowActivityAreaDto[];
	tasks: IWorkflowTask[];
	stages: ITaskStage[];
	stageSet: IProjectTaskStageSetDto | null;
	outOfSetTasks: IWorkflowTask[];
	teamSemesterId: number | null;
	tasksLoaded: boolean;
	tasksError: string | null;
	isLoadingDashboard: boolean;
	dashboardLoaded: boolean;
	dashboardError: string | null;
	dashboardMyTasks: IWorkflowTask[];
	dashboardTeamProgress: IProjectTaskDashboardProgressDto;
	dashboardStagesProgress: IProjectTaskDashboardStageProgressDto[];
	dashboardStageSet: IProjectTaskStageSetDto | null;
	teamArtifacts: IWorkflowTeamArtifact[];
	isLoadingTeamArtifacts: boolean;
	teamArtifactsLoaded: boolean;
	teamArtifactsError: string | null;
	recentTeamArtifacts: IWorkflowTeamArtifact[];
	isLoadingRecentTeamArtifacts: boolean;
	recentTeamArtifactsLoaded: boolean;
	recentTeamArtifactsError: string | null;
	teamActivity: IWorkflowTeamActivityFeedItem[];
	isLoadingTeamActivity: boolean;
	teamActivityLoaded: boolean;
	teamActivityError: string | null;
	teamActivityNextUrl: string | null;
	teamInfo: IWorkflowTeamInfo | null;
	isLoadingTeamInfo: boolean;
	teamInfoLoaded: boolean;
	teamInfoError: string | null;
	teamProject: IWorkflowTeamProject | null;
	isLoadingTeamProject: boolean;
	teamProjectLoaded: boolean;
	teamProjectError: string | null;
	memberInfo: IWorkflowMemberInfo | null;
	memberInfoMemberId: number | null;
	isLoadingMemberInfo: boolean;
	memberInfoError: string | null;
	error: string | null;
	referenceLoaded: boolean;
}

export interface IWorkflowDashboardResponse {
	myTasks: IWorkflowTask[];
	teamProgress: IProjectTaskDashboardProgressDto;
	stagesProgress: IProjectTaskDashboardStageProgressDto[];
	stageSet: IProjectTaskStageSetDto | null;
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
	stages: ITaskStage[];
	stageSet: IProjectTaskStageSetDto | null;
	outOfSetTasks: IWorkflowTask[];
}