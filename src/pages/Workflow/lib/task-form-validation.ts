import type { TTaskActivitySphereId, TTaskStatus } from '../types/tasks';

export interface IWorkflowTaskFieldErrors {
	title: string;
	description: string;
	sphere: string;
	dueAt: string;
	assignee: string;
}

const emptyFieldErrors = (): IWorkflowTaskFieldErrors => ({
	title: '',
	description: '',
	sphere: '',
	dueAt: '',
	assignee: '',
});

export interface IWorkflowTaskValidationInput {
	title: string;
	description: string;
	dueAt: string;
	startAt?: string;
	activitySphereIds: TTaskActivitySphereId[];
	assigneeIds: number[];
	status: TTaskStatus;
	/** Обязательная задача: контентные поля не проверяем, только исполнителей. */
	skipContentFields?: boolean;
}

export const validateWorkflowTaskFields = (
	input: IWorkflowTaskValidationInput
): IWorkflowTaskFieldErrors => {
	const errors = emptyFieldErrors();

	if (!input.skipContentFields) {
		const title = input.title.trim();

		if (!title) {
			errors.title = 'Укажите название задачи';
		} else if (title.length > 255) {
			errors.title = 'Название не длиннее 255 символов';
		}

		if (!input.description.trim()) {
			errors.description = 'Укажите описание задачи';
		}

		if (input.activitySphereIds.length === 0) {
			errors.sphere = 'Выберите хотя бы одну сферу';
		}

		if (!input.dueAt.trim()) {
			errors.dueAt = 'Укажите дату завершения';
		} else if (input.startAt && input.dueAt < input.startAt) {
			errors.dueAt = 'Дата завершения не может быть раньше даты начала';
		}
	}

	if (input.assigneeIds.length === 0) {
		if (input.status === 'in_progress') {
			errors.assignee =
				'Для статуса «В работе» нужен хотя бы один исполнитель';
		} else if (input.status === 'on_review') {
			errors.assignee =
				'Для статуса «На проверке» нужен хотя бы один исполнитель';
		}
	}

	return errors;
};

export const hasWorkflowTaskFieldErrors = (errors: IWorkflowTaskFieldErrors) =>
	Object.values(errors).some(Boolean);