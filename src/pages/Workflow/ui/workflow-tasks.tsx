import type { FC } from 'react';
import type {
	ITaskFormValues,
	IWorkflowTask,
	TTaskActivitySphereId,
	TTaskStageId,
	TTaskStatus,
} from '../types/tasks';

import { useCallback, useMemo, useState } from 'react';

import { useSelector } from '../../../store/store';
import { selectWorkflowTaskStatusOptions } from '../../../store/workflow/selectors';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';

import { Modal } from '../../../shared/components/Modal/ui/modal';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';

import { mockTasks, mockTeamMembers } from '../lib/mock';
import {
	createHistoryItem,
	getOverallTaskProgress,
	taskStages,
} from '../lib/tasks';

import { WorkflowTaskColumn } from './workflow-task-column';
import { WorkflowTaskDetail } from './workflow-task-detail';
import { WorkflowTaskForm } from './workflow-task-form';

import styles from '../styles/tasks.module.scss';

const emptyForm = (stageId: TTaskStageId): ITaskFormValues => ({
	title: '',
	description: '',
	stageId,
	status: 'planned',
	activitySphereIds: [],
	assigneeIds: [],
	startAt: '',
	dueAt: '',
});

export const WorkflowTasks: FC = () => {
	useWorkflowReference();

	const taskStatusOptions = useSelector(selectWorkflowTaskStatusOptions);

	const resolveStatusLabel = useCallback(
		(status: TTaskStatus) =>
			taskStatusOptions.find((option) => option.id === status)?.name ?? status,
		[taskStatusOptions]
	);

	const [tasks, setTasks] = useState<IWorkflowTask[]>(mockTasks);
	const members = mockTeamMembers;
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [createStageId, setCreateStageId] = useState<TTaskStageId | null>(null);
	const [dragId, setDragId] = useState<number | null>(null);
	const [overStageId, setOverStageId] = useState<TTaskStageId | null>(null);

	const selectedTask = tasks.find((task) => task.id === selectedId) || null;
	const overall = useMemo(() => getOverallTaskProgress(tasks), [tasks]);

	const nextId = () => Math.max(0, ...tasks.map((task) => task.id)) + 1;

	const addHistory = (task: IWorkflowTask, text: string): IWorkflowTask => {
		const historyId = Math.max(0, ...task.history.map((item) => item.id)) + 1;

		return {
			...task,
			history: [createHistoryItem(text, historyId), ...task.history],
		};
	};

	const handleCreate = (values: ITaskFormValues) => {
		const id = nextId();

		setTasks((prev) => [
			...prev,
			{
				id,
				title: values.title,
				description: values.description,
				stageId: values.stageId,
				status: values.status,
				activitySphereIds: values.activitySphereIds,
				assigneeIds: values.assigneeIds,
				startAt: values.startAt || undefined,
				dueAt: values.dueAt,
				comments: [],
				files: [],
				links: [],
				subtasks: [],
				history: [createHistoryItem('Задача создана', 1)],
			},
		]);
		setCreateStageId(null);
	};

	const handleSave = (values: {
		description: string;
		startAt: string;
		dueAt: string;
		assigneeIds: number[];
		activitySphereIds: TTaskActivitySphereId[];
		status: TTaskStatus;
	}) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				let next: IWorkflowTask = {
					...task,
					description: values.description,
					startAt: values.startAt || undefined,
					dueAt: values.dueAt,
					assigneeIds: values.assigneeIds,
					activitySphereIds: values.activitySphereIds,
					status: values.status,
				};

				if (task.status !== values.status) {
					next = addHistory(
						next,
						`Статус изменён на «${resolveStatusLabel(values.status)}»`
					);
				}

				if (
					task.assigneeIds.join(',') !== values.assigneeIds.join(',')
				) {
					next = addHistory(next, 'Изменён список исполнителей');
				}

				if (
					task.activitySphereIds.join(',') !==
					values.activitySphereIds.join(',')
				) {
					next = addHistory(next, 'Изменены сферы деятельности');
				}

				return next;
			})
		);
		setSelectedId(null);
	};

	const handleComment = (text: string) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				const commentId =
					Math.max(0, ...task.comments.map((item) => item.id)) + 1;

				return addHistory(
					{
						...task,
						comments: [
							...task.comments,
							{
								id: commentId,
								author: 'Соколов Артём',
								authorRole: 'leader',
								text,
								createdAt: createHistoryItem('', 0).createdAt,
							},
						],
					},
					'Добавлен комментарий'
				);
			})
		);
	};

	const handleAddLink = (label: string, url: string) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				const linkId = Math.max(0, ...task.links.map((item) => item.id)) + 1;

				return addHistory(
					{
						...task,
						links: [...task.links, { id: linkId, label, url }],
					},
					'Добавлена ссылка'
				);
			})
		);
	};

	const handleAddFile = (name: string, size: string, url?: string) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				const fileId = Math.max(0, ...task.files.map((item) => item.id)) + 1;

				return addHistory(
					{
						...task,
						files: [
							...task.files,
							{
								id: fileId,
								name,
								size,
								uploadedAt: createHistoryItem('', 0).createdAt,
								author: 'Соколов Артём',
								url,
							},
						],
					},
					'Прикреплён файл'
				);
			})
		);
	};

	const handleAddSubtask = (title: string, assigneeId: number | null) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				const subtaskId =
					Math.max(0, ...task.subtasks.map((item) => item.id)) + 1;

				return addHistory(
					{
						...task,
						subtasks: [
							...task.subtasks,
							{ id: subtaskId, title, assigneeId, isDone: false },
						],
					},
					'Добавлена подзадача'
				);
			})
		);
	};

	const handleToggleSubtask = (subtaskId: number) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				const subtask = task.subtasks.find((item) => item.id === subtaskId);

				if (!subtask) {
					return task;
				}

				return addHistory(
					{
						...task,
						subtasks: task.subtasks.map((item) =>
							item.id === subtaskId ? { ...item, isDone: !item.isDone } : item
						),
					},
					subtask.isDone
						? `Подзадача «${subtask.title}» снята с выполнения`
						: `Подзадача «${subtask.title}» выполнена`
				);
			})
		);
	};

	const handleAssignSubtask = (
		subtaskId: number,
		assigneeId: number | null
	) => {
		if (!selectedId) {
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== selectedId) {
					return task;
				}

				return {
					...task,
					subtasks: task.subtasks.map((item) =>
						item.id === subtaskId ? { ...item, assigneeId } : item
					),
				};
			})
		);
	};

	const handleDrop = (stageId: TTaskStageId) => {
		if (dragId === null) {
			setOverStageId(null);
			return;
		}

		setTasks((prev) =>
			prev.map((task) => {
				if (task.id !== dragId || task.stageId === stageId) {
					return task;
				}

				return addHistory(
					{ ...task, stageId },
					`Задача перенесена на этап ${stageId}`
				);
			})
		);
		setDragId(null);
		setOverStageId(null);
	};

	return (
		<div className={styles.page}>
			<div className={styles.summary}>
				<div className={styles.summary__text}>
					<h2 className={styles.summary__title}>Задачи команды</h2>
					<p className={styles.summary__caption}>
						{overall.done} из {overall.total} задач выполнено
					</p>
				</div>
				<div className={styles.summary__progress}>
					<ProgressBar
						value={overall.done}
						max={overall.total || 1}
						withInfo
						caption='Общий прогресс'
					/>
				</div>
			</div>

			<div className={styles.board}>
				{taskStages.map((stage) => (
					<WorkflowTaskColumn
						key={stage.id}
						stage={stage}
						tasks={tasks}
						members={members}
						isOver={overStageId === stage.id}
						onOpenTask={(task) => {
							setSelectedId(task.id);
						}}
						onCreate={(stageId) => setCreateStageId(stageId)}
						onDragStart={setDragId}
						onDragOver={setOverStageId}
						onDrop={handleDrop}
						onDragLeave={() => setOverStageId(null)}
					/>
				))}
			</div>

			<Modal
				isOpen={Boolean(createStageId)}
				onClose={() => setCreateStageId(null)}
				title='Новая задача'
				description='Задачу может создать участник, капитан или наставник.'
				modalWidth='large'>
				{createStageId && (
					<WorkflowTaskForm
						initial={emptyForm(createStageId)}
						members={members}
						submitText='Создать задачу'
						onSubmit={handleCreate}
						onCancel={() => setCreateStageId(null)}
					/>
				)}
			</Modal>

			<Modal
				isOpen={Boolean(selectedTask)}
				onClose={() => {
					setSelectedId(null);
				}}
				title={selectedTask?.title}
				modalWidth='large'>
				{selectedTask && (
					<WorkflowTaskDetail
						task={selectedTask}
						members={members}
						onSave={handleSave}
						onAddComment={handleComment}
						onAddLink={handleAddLink}
						onAddFile={handleAddFile}
						onAddSubtask={handleAddSubtask}
						onToggleSubtask={handleToggleSubtask}
						onAssignSubtask={handleAssignSubtask}
					/>
				)}
			</Modal>
		</div>
	);
};
