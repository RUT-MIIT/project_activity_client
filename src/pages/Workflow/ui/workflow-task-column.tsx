import type { FC } from 'react';
import type { ITaskMember, ITaskStage, IWorkflowTask } from '../types/tasks';

import { useState } from 'react';

import { Button } from '../../../shared/components/Button/ui/button';
import { Modal } from '../../../shared/components/Modal/ui/modal';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';

import { excludeArchivedTasks, getStageProgress } from '../lib/tasks';

import { WorkflowStageModal } from './workflow-stage-modal';
import { WorkflowTaskCard } from './workflow-task-card';

import styles from '../styles/tasks.module.scss';

interface IWorkflowTaskColumnProps {
	stage: ITaskStage;
	tasks: IWorkflowTask[];
	members: ITaskMember[];
	isOver: boolean;
	columnTasks?: IWorkflowTask[];
	allowCreate?: boolean;
	canAcceptDrop?: boolean;
	canDragTask?: (task: IWorkflowTask) => boolean;
	onOpenTask: (task: IWorkflowTask) => void;
	onCreate: (stageId: ITaskStage['id']) => void;
	onDragStart: (taskId: number) => void;
	onDragOver: (stageId: ITaskStage['id']) => void;
	onDrop: (stageId: ITaskStage['id']) => void;
	onDragLeave: () => void;
}

export const WorkflowTaskColumn: FC<IWorkflowTaskColumnProps> = ({
	stage,
	tasks,
	members,
	isOver,
	columnTasks,
	allowCreate = true,
	canAcceptDrop = false,
	canDragTask = () => false,
	onOpenTask,
	onCreate,
	onDragStart,
	onDragOver,
	onDrop,
	onDragLeave,
}) => {
	const [isStageOpen, setIsStageOpen] = useState(false);
	const stageTasks =
		columnTasks ?? tasks.filter((task) => task.stageId === stage.id);
	const progressTasks = excludeArchivedTasks(stageTasks);
	const progress = columnTasks
		? {
				total: progressTasks.length,
				done: progressTasks.filter((task) => task.status === 'done').length,
			}
		: getStageProgress(tasks, stage.id);

	return (
		<section
			className={`${styles.column} ${isOver ? styles.column_over : ''}`}
			onDragOver={(event) => {
				if (!canAcceptDrop) {
					return;
				}

				event.preventDefault();
				onDragOver(stage.id);
			}}
			onDrop={(event) => {
				event.preventDefault();
				onDrop(stage.id);
			}}
			onDragLeave={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node)) {
					onDragLeave();
				}
			}}>
			<div className={styles.column__header}>
				<div className={styles.column__heading}>
					<p className={styles.column__title}>{stage.shortTitle}</p>
					<button
						type='button'
						className={styles.column__info}
						aria-label='Подробнее об этапе'
						onClick={() => setIsStageOpen(true)}
					/>
				</div>
				<ProgressBar
					value={progress.done}
					max={progress.total || 1}
					withInfo
					caption={`${progress.done} из ${progress.total} выполнено`}
				/>
			</div>
			<div className={styles.column__list}>
				{stageTasks.map((task) => (
					<WorkflowTaskCard
						key={task.id}
						task={task}
						members={members}
						canDrag={canDragTask(task)}
						onOpen={onOpenTask}
						onDragStart={onDragStart}
					/>
				))}
				{stageTasks.length === 0 && (
					<p className={styles.column__empty}>В этапе пока нет задач</p>
				)}
			</div>
			{allowCreate && (
				<Button
					text='Добавить задачу'
					color='blue'
					width='full'
					withIcon={{ type: 'add', color: 'white' }}
					onClick={() => onCreate(stage.id)}
				/>
			)}

			<Modal
				isOpen={isStageOpen}
				onClose={() => setIsStageOpen(false)}
				title={stage.title}>
				<WorkflowStageModal stage={stage} />
			</Modal>
		</section>
	);
};
