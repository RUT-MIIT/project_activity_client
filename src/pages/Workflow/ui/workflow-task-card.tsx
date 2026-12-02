import type { FC } from 'react';
import type { ITaskMember, IWorkflowTask } from '../types/tasks';

import { useRef } from 'react';

import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';

import {
	formatTaskDate,
	getMemberNameParts,
	getTaskAssignees,
} from '../lib/tasks';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import styles from '../styles/tasks.module.scss';

interface IWorkflowTaskCardProps {
	task: IWorkflowTask;
	members: ITaskMember[];
	onOpen: (task: IWorkflowTask) => void;
	onDragStart: (taskId: number) => void;
}

export const WorkflowTaskCard: FC<IWorkflowTaskCardProps> = ({
	task,
	members,
	onOpen,
	onDragStart,
}) => {
	const wasDragged = useRef(false);
	const assignees = getTaskAssignees(task, members);
	const artifactsCount = task.files.length + task.links.length;

	return (
		<article
			className={`${styles.card} ${
				task.status === 'archived' ? styles.card_archived : ''
			}`}
			draggable
			onDragStart={(event) => {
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
			<p className={styles.card__due}>до {formatTaskDate(task.dueAt)}</p>
			<div className={styles.card__footer}>
				<div className={styles.card__people}>
					{assignees.map((member) => {
						const { firstName, lastName } = getMemberNameParts(member.fullName);

						return (
							<TeamAvatar
								key={member.id}
								firstName={firstName}
								lastName={lastName}
								memberRole={member.role}
								size='small'
							/>
						);
					})}
				</div>
				<p className={styles.card__meta}>
					{task.comments.length > 0 ? `${task.comments.length} комм.` : ''}
					{task.comments.length > 0 && artifactsCount > 0 ? ' · ' : ''}
					{artifactsCount > 0 ? `${artifactsCount} арт.` : ''}
				</p>
			</div>
		</article>
	);
};
