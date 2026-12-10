import type { FC } from 'react';
import type { ITaskMember, IWorkflowTask } from '../types/tasks';

import { useRef } from 'react';

import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { Tooltip } from '../../../shared/components/Tooltip/ui/tooltip';

import { getMemberRoleName } from '../lib/helpers';
import {
	formatTaskCardPeriod,
	getMemberNameParts,
	getTaskAssignees,
	isTaskArchived,
} from '../lib/tasks';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import styles from '../styles/tasks.module.scss';

interface IWorkflowTaskCardProps {
	task: IWorkflowTask;
	members: ITaskMember[];
	canDrag?: boolean;
	onOpen: (task: IWorkflowTask) => void;
	onDragStart: (taskId: number) => void;
}

export const WorkflowTaskCard: FC<IWorkflowTaskCardProps> = ({
	task,
	members,
	canDrag = false,
	onOpen,
	onDragStart,
}) => {
	const wasDragged = useRef(false);
	const assignees = getTaskAssignees(task, members);
	const commentsCount = task.comments.length || task.commentsCount || 0;
	const artifactsCount =
		task.files.length + task.links.length || task.artifactsCount || 0;
	const subtasksCount =
		task.subtasksCount ?? task.subtasks.length;
	const completedSubtasksCount =
		task.completedSubtasksCount ??
		task.subtasks.filter((item) => item.isDone).length;
	const metaParts = [
		commentsCount > 0 ? `${commentsCount} комм.` : '',
		artifactsCount > 0 ? `${artifactsCount} арт.` : '',
	].filter(Boolean);
	const hasSubtasksProgress = subtasksCount > 0;
	const taskPeriodLabel = formatTaskCardPeriod(task.startAt, task.dueAt);

	return (
		<article
			className={`${styles.card} ${
				isTaskArchived(task) ? styles.card_archived : ''
			}`}
			draggable={canDrag && !task.isRequired}
			onDragStart={(event) => {
				if (!canDrag || task.isRequired) {
					event.preventDefault();
					return;
				}

				wasDragged.current = true;
				event.dataTransfer.setData('text/plain', String(task.id));
				event.dataTransfer.effectAllowed = 'move';
				onDragStart(task.id);
			}}
			onClick={() => {
				if (wasDragged.current) {
					wasDragged.current = false;
					return;
				}

				onOpen(task);
			}}>
			<div className={styles.card__top}>
				<div className={styles.card__head}>
					<div className={styles.card__badge}>
						<TaskStatusBadge status={task.status} />
					</div>
					{task.activitySphereIds.length > 0 && (
						<div className={styles.card__spheres}>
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
				<p className={styles.card__title}>{task.title}</p>
			</div>
			{taskPeriodLabel && (
				<p className={styles.card__due}>{taskPeriodLabel}</p>
			)}
			<div className={styles.card__footer}>
				<div className={styles.card__people}>
					{assignees.map((member) => {
						const { firstName, lastName } = getMemberNameParts(member.fullName);
						const roleName = getMemberRoleName(member.role);
						const avatar = (
							<TeamAvatar
								firstName={firstName}
								lastName={lastName}
								memberRole={member.role}
								size='small'
							/>
						);
						const tooltipRoot =
							typeof document !== 'undefined'
								? document.getElementById('tooltip-root')
								: null;

						if (!tooltipRoot) {
							return (
								<span
									key={member.id}
									className={styles.card__person}
									title={`${member.fullName} — ${roleName}`}>
									{avatar}
								</span>
							);
						}

						return (
							<Tooltip
								key={member.id}
								placement='top'
								content={
									<span className={styles.card__personTip}>
										<span className={styles.card__personTipName}>
											{member.fullName}
										</span>
										<span className={styles.card__personTipRole}>
											{roleName}
										</span>
									</span>
								}>
								{avatar}
							</Tooltip>
						);
					})}
				</div>
				{metaParts.length > 0 && (
					<p className={styles.card__meta}>{metaParts.join(' · ')}</p>
				)}
			</div>
			{hasSubtasksProgress && (
				<div className={styles.card__subtasks}>
					<div className={styles.card__subtasksHead}>
						<span className={styles.card__subtasksLabel}>Подзадачи</span>
						<span className={styles.card__subtasksCount}>
							{completedSubtasksCount} из {subtasksCount}
						</span>
					</div>
					<div className={styles.card__subtasksBar}>
						<ProgressBar
							value={completedSubtasksCount}
							max={subtasksCount}
						/>
					</div>
				</div>
			)}
		</article>
	);
};
