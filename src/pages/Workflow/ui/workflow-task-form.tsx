import type { FC, FormEvent } from 'react';
import type { ITaskFormValues, ITaskMember } from '../types/tasks';

import { useMemo, useState } from 'react';

import { useSelector } from '../../../store/store';
import {
	selectWorkflowActivitySphereOptions,
	selectWorkflowTaskStatusOptions,
} from '../../../store/workflow/selectors';

import { Form } from '../../../shared/components/Form/ui/form';
import {
	FormButtons,
	FormField,
	FormInput,
	FormTextarea,
} from '../../../shared/components/Form/components';
import { Button } from '../../../shared/components/Button/ui/button';
import { Select } from '../../../shared/components/Select/ui/select';
import { MultiSelect } from '../../../shared/components/Select/ui/multi-select';

import { filterTaskStatusOptionsForCreate } from '../lib/task-permissions';
import {
	hasWorkflowTaskFieldErrors,
	validateWorkflowTaskFields,
} from '../lib/task-form-validation';

interface IWorkflowTaskFormProps {
	initial: ITaskFormValues;
	members: ITaskMember[];
	submitText: string;
	isSubmitting?: boolean;
	onSubmit: (values: ITaskFormValues) => void;
	onCancel: () => void;
}

export const WorkflowTaskForm: FC<IWorkflowTaskFormProps> = ({
	initial,
	members,
	submitText,
	isSubmitting = false,
	onSubmit,
	onCancel,
}) => {
	const [values, setValues] = useState<ITaskFormValues>(initial);
	const [titleError, setTitleError] = useState('');
	const [descriptionError, setDescriptionError] = useState('');
	const [sphereError, setSphereError] = useState('');
	const [dueError, setDueError] = useState('');
	const [assigneeError, setAssigneeError] = useState('');
	const taskActivitySphereOptions = useSelector(
		selectWorkflowActivitySphereOptions
	);
	const taskStatusOptions = useSelector(selectWorkflowTaskStatusOptions);
	const createStatusOptions = useMemo(
		() => filterTaskStatusOptionsForCreate(taskStatusOptions),
		[taskStatusOptions]
	);
	const memberOptions = members.map((member) => ({
		id: member.id,
		name: member.fullName,
	}));

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const fieldErrors = validateWorkflowTaskFields({
			title: values.title,
			description: values.description,
			dueAt: values.dueAt,
			startAt: values.startAt,
			activitySphereIds: values.activitySphereIds,
			assigneeIds: values.assigneeIds,
			status: values.status,
		});

		setTitleError(fieldErrors.title);
		setDescriptionError(fieldErrors.description);
		setSphereError(fieldErrors.sphere);
		setDueError(fieldErrors.dueAt);
		setAssigneeError(fieldErrors.assignee);

		if (hasWorkflowTaskFieldErrors(fieldErrors) || isSubmitting) {
			return;
		}

		onSubmit({
			...values,
			title: values.title.trim(),
			description: values.description.trim(),
		});
	};

	return (
		<Form name='workflow-task-form' onSubmit={handleSubmit}>
			<FormField
				title='Название задачи*'
				fieldError={{ text: titleError, isShow: Boolean(titleError) }}>
				<FormInput
					name='title'
					value={values.title}
					onChange={(event) =>
						setValues((prev) => ({ ...prev, title: event.target.value }))
					}
				/>
			</FormField>
			<FormField
				title='Подробное описание*'
				fieldError={{
					text: descriptionError,
					isShow: Boolean(descriptionError),
				}}>
				<FormTextarea
					name='description'
					value={values.description}
					onChange={(event) =>
						setValues((prev) => ({
							...prev,
							description: event.target.value,
						}))
					}
				/>
			</FormField>
			<FormField
				title='Сфера деятельности*'
				withInfo
				infoText='Можно выбрать несколько сфер, к которым относится задача.'
				fieldError={{ text: sphereError, isShow: Boolean(sphereError) }}>
				<MultiSelect
					options={taskActivitySphereOptions}
					selectedOptions={taskActivitySphereOptions.filter((sphere) =>
						values.activitySphereIds.includes(sphere.id)
					)}
					onChange={(selected) =>
						setValues((prev) => ({
							...prev,
							activitySphereIds: selected.map((item) => item.id),
						}))
					}
					placeholder='Выберите сферы'
					listHeight='240'
				/>
			</FormField>
			<FormField title='Статус'>
				<Select
					options={createStatusOptions}
					currentOption={
						createStatusOptions.find((option) => option.id === values.status) ||
						null
					}
					onChooseOption={(option) => {
						if (option) {
							setValues((prev) => ({ ...prev, status: option.id }));
						}
					}}
					withClear={false}
				/>
			</FormField>
			<FormField
				title='Исполнители'
				fieldError={{ text: assigneeError, isShow: Boolean(assigneeError) }}>
				<MultiSelect
					options={memberOptions}
					selectedOptions={memberOptions.filter((member) =>
						values.assigneeIds.includes(member.id)
					)}
					onChange={(selected) =>
						setValues((prev) => ({
							...prev,
							assigneeIds: selected.map((item) => item.id),
						}))
					}
					placeholder='Назначьте участников'
				/>
			</FormField>
			<FormField title='Дата начала'>
				<FormInput
					type='date'
					name='startAt'
					value={values.startAt}
					onChange={(event) =>
						setValues((prev) => ({ ...prev, startAt: event.target.value }))
					}
				/>
			</FormField>
			<FormField
				title='Дата завершения*'
				fieldError={{ text: dueError, isShow: Boolean(dueError) }}>
				<FormInput
					type='date'
					name='dueAt'
					value={values.dueAt}
					onChange={(event) =>
						setValues((prev) => ({ ...prev, dueAt: event.target.value }))
					}
				/>
			</FormField>
			<FormButtons withMargin>
				<Button
					text='Отмена'
					color='cancel'
					onClick={onCancel}
					isBlock={isSubmitting}
				/>
				<Button
					type='submit'
					text={isSubmitting ? 'Создание…' : submitText}
					color='blue'
					isBlock={isSubmitting}
				/>
			</FormButtons>
		</Form>
	);
};
