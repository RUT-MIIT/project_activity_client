import type { FC } from 'react';
import type { IWorkflowTask } from '../types/tasks';

import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';

import { formatTaskCardPeriod } from '../lib/tasks';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import styles from '../styles/workflow.module.scss';

interface IWorkflowOverviewTaskCardProps {
	task: IWorkflowTask;
}

export const WorkflowOverviewTaskCard: FC<IWorkflowOverviewTaskCardProps> = ({
	task,
}) => {
	const periodLabel = formatTaskCardPeriod(task.startAt, task.dueAt);
	const subtasksCount = task.subtasksCount ?? task.subtasks.length;
	const completedSubtasksCount =
		task.completedSubtasksCount ??
		task.subtasks.filter((item) => item.isDone).length;
	const commentsCount = task.comments.length || task.commentsCount || 0;
	const artifactsCount =
		task.files.length + task.links.length || task.artifactsCount || 0;
	const coAssigneesCount = Math.max(0, task.assigneeIds.length - 1);
	const hasSubtasksProgress = subtasksCount > 0;

	const metaParts = [
		commentsCount > 0 ? `${commentsCount} комм.` : '',
		artifactsCount > 0 ? `${artifactsCount} арт.` : '',
		coAssigneesCount > 0 ? `ещё ${coAssigneesCount} исп.` : '',
	].filter(Boolean);

	const showContext = Boolean(task.stageTitle || periodLabel);
	const showBottom = showContext || metaParts.length > 0 || hasSubtasksProgress;

	return (
		<article className={styles.overviewMyTask}>
			<div className={styles.overviewMyTask__top}>
				<div className={styles.overviewMyTask__statusRow}>
					<TaskStatusBadge status={task.status} />
				</div>
				{task.activitySphereIds.length > 0 && (
					<div
						className={styles.overviewMyTask__spheres}
						aria-label='Сферы деятельности'>
						{[...task.activitySphereIds]
							.sort((left, right) => left - right)
							.map((sphereId) => (
								<TaskActivitySphereIcon
									key={sphereId}
									sphereId={sphereId}
									size='small'
								/>
							))}
					</div>
				)}
			</div>

			<p className={styles.overviewMyTask__title}>{task.title}</p>

			{showBottom && (
				<div className={styles.overviewMyTask__bottom}>
					<div className={styles.overviewMyTask__bottomMain}>
						{showContext && (
							<p className={styles.overviewMyTask__context}>
								{task.stageTitle && (
									<>
										<span className={styles.overviewMyTask__contextLabel}>
											Этап:
										</span>{' '}
										{task.stageTitle}
									</>
								)}
								{task.stageTitle && periodLabel && (
									<span className={styles.overviewMyTask__contextDot}>
										{' '}
										·{' '}
									</span>
								)}
								{periodLabel && (
									<span className={styles.overviewMyTask__contextPeriod}>
										{periodLabel}
									</span>
								)}
							</p>
						)}
						{metaParts.length > 0 && (
							<p className={styles.overviewMyTask__meta}>
								{metaParts.join(' · ')}
							</p>
						)}
					</div>

					{hasSubtasksProgress && (
						<div className={styles.overviewMyTask__subtasks}>
							<div className={styles.overviewMyTask__subtasksHead}>
								<span className={styles.overviewMyTask__subtasksLabel}>
									Подзадачи
								</span>
								<span className={styles.overviewMyTask__subtasksCount}>
									{completedSubtasksCount} из {subtasksCount}
								</span>
							</div>
							<div className={styles.overviewMyTask__subtasksBar}>
								<ProgressBar
									value={completedSubtasksCount}
									max={subtasksCount}
								/>
							</div>
						</div>
					)}
				</div>
			)}
		</article>
	);
};