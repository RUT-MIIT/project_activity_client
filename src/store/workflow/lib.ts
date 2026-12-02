import type { ITaskFormValues, IWorkflowTask } from '../../pages/Workflow/types/tasks';
import type { TTaskActivitySphereId, TTaskStageId, TTaskStatus } from '../../pages/Workflow/types/tasks';
import type {
	ICreateProjectTaskRequest,
	IProjectTaskDto,
	IWorkflowActivityAreaDto,
	IWorkflowTaskStatusDto,
} from './types';


export const mapTaskStatusCodeToId = (status: TTaskStatus): number | null => {
	switch (status) {
		case 'planned':
			return 1;
		case 'in_progress':
			return 2;
		case 'done':
			return 3;
		case 'archived':
			return 4;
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
			return 'done';
		case 4:
			return 'archived';
		default:
			return null;
	}
};

export const mapTaskStatusDtosToOptions = (statuses: IWorkflowTaskStatusDto[]) =>
	statuses
		.map((item) => {
			const id = mapTaskStatusIdToCode(item.id);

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

const isTaskStageId = (value: number): value is TTaskStageId =>
	value >= 1 && value <= 5;

export const mapProjectTaskDtoToWorkflowTask = (
	dto: IProjectTaskDto
): IWorkflowTask => {
	const status = mapTaskStatusIdToCode(dto.status_id) ?? 'planned';
	const stageId = isTaskStageId(dto.stage_id) ? dto.stage_id : 1;

	return {
		id: dto.id,
		title: dto.title,
		description: dto.description,
		stageId,
		status,
		activitySphereIds: dto.activity_area_ids as TTaskActivitySphereId[],
		assigneeIds: dto.assignee_ids,
		startAt: dto.start_date || undefined,
		dueAt: dto.due_date,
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
		due_date: values.dueAt,
	};

	if (values.startAt) {
		body.start_date = values.startAt;
	}

	body.assignee_ids = values.assigneeIds;

	return body;
};