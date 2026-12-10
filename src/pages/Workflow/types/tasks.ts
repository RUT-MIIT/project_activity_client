export type TTaskStatus =
	| 'planned'
	| 'in_progress'
	| 'on_review'
	| 'done'
	| 'archived';

export type TTaskActivitySphereId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type TTaskStageId = number;

export type TTaskMemberRole = 'leader' | 'member' | 'mentor';

export type TStageState = 'not_started' | 'in_progress' | 'completed';

export interface ITaskMember {
	id: number;
	fullName: string;
	role: TTaskMemberRole;
}

export interface ITaskComment {
	id: number;
	author: string;
	authorId?: number;
	authorRole: TTaskMemberRole;
	text: string;
	createdAt: string;
	updatedAt?: string;
	isEdited?: boolean;
	canEdit?: boolean;
	canDelete?: boolean;
}

export interface ITaskFile {
	id: number;
	name: string;
	originalName?: string;
	size: string;
	uploadedAt: string;
	author: string;
	url?: string;
}

export interface ITaskLink {
	id: number;
	label: string;
	url: string;
}

export interface ITaskHistoryItem {
	id: number;
	kind:
		| 'created'
		| 'updated'
		| 'comment_added'
		| 'artifact_added'
		| 'subtask_created'
		| 'subtask_updated'
		| 'subtask_deleted';
	createdAt: string;
	actorName: string;
	headline: string;
	details: string[];
}

export interface ITaskSubtask {
	id: number;
	title: string;
	assigneeId: number | null;
	isDone: boolean;
	canEdit?: boolean;
	canToggleCompleted?: boolean;
	canDelete?: boolean;
	authorName?: string;
	createdAt?: string;
	completedByName?: string;
	completedAt?: string;
}

export interface ITaskActivitySphere {
	id: TTaskActivitySphereId;
	title: string;
	examples: string;
}

export interface IWorkflowTask {
	id: number;
	title: string;
	description: string;
	stageId: TTaskStageId;
	stageTitle?: string;
	createdById?: number | null;
	status: TTaskStatus;
	activitySphereIds: TTaskActivitySphereId[];
	assigneeIds: number[];
	startAt?: string;
	dueAt?: string;
	isRequired?: boolean;
	commentsCount?: number;
	artifactsCount?: number;
	subtasksCount?: number;
	completedSubtasksCount?: number;
	descriptionLoaded?: boolean;
	comments: ITaskComment[];
	files: ITaskFile[];
	links: ITaskLink[];
	history: ITaskHistoryItem[];
	subtasks: ITaskSubtask[];
}

export interface ITaskStage {
	id: TTaskStageId;
	title: string;
	shortTitle: string;
	description: string;
	position?: number;
}

export interface ITaskFormValues {
	title: string;
	description: string;
	stageId: TTaskStageId;
	status: TTaskStatus;
	activitySphereIds: TTaskActivitySphereId[];
	assigneeIds: number[];
	startAt: string;
	dueAt: string;
}
