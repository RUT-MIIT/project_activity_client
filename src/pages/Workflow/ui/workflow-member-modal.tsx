import type { FC } from 'react';
import type { ITaskMember, IWorkflowTask } from '../types/tasks';

import { useMemo, useState } from 'react';

import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { Button } from '../../../shared/components/Button/ui/button';
import { Tabs } from '../../../shared/components/Tabs/ui/tabs';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';
import { Notice } from '../../../shared/components/Notice/ui/notice';

import { getMemberRoleName } from '../lib/helpers';
import {
	formatTaskDate,
	getMemberNameParts,
	getMemberProgress,
	getMemberTasks,
	getMemberUploadedArtifacts,
} from '../lib/tasks';

import { MemberSphereInterestsChart } from './member-sphere-interests-chart';
import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import styles from '../styles/workflow.module.scss';
import fileStyles from '../styles/tasks.module.scss';

type TMemberModalTab = 'tasks' | 'spheres' | 'artifacts';

interface IWorkflowMemberModalProps {
	member: ITaskMember;
	tasks: IWorkflowTask[];
}

const openArtifact = (url?: string) => {
	if (url) {
		window.open(url, '_blank', 'noopener,noreferrer');
	}
};

export const WorkflowMemberModal: FC<IWorkflowMemberModalProps> = ({
	member,
	tasks,
}) => {
	const [tab, setTab] = useState<TMemberModalTab>('tasks');
	const { firstName, lastName } = getMemberNameParts(member.fullName);
	const memberTasks = useMemo(
		() =>
			getMemberTasks(tasks, member.id).filter(
				(task) => task.status !== 'archived'
			),
		[member.id, tasks]
	);
	const progress = getMemberProgress(tasks, member.id);
	const memberArtifacts = useMemo(
		() => getMemberUploadedArtifacts(tasks, member.id, member.fullName),
		[member.fullName, member.id, tasks]
	);

	return (
		<div className={styles.member}>
			<div className={styles.member__top}>
				<div className={styles.member__head}>
					<TeamAvatar
						firstName={firstName}
						lastName={lastName}
						memberRole={member.role}
					/>
					<div>
						<p className={styles.member__name}>{member.fullName}</p>
						<p className={styles.member__role}>
							{getMemberRoleName(member.role)}
						</p>
					</div>
				</div>
				<div className={styles.member__progress}>
					<ProgressBar
						value={progress.done}
						max={progress.total || 1}
						withInfo
						caption={`Выполнено ${progress.done} из ${progress.total} задач`}
					/>
				</div>
			</div>

			<div className={styles.member__tabs}>
				<Tabs
					activeTab={tab}
					onTabChange={(path) => setTab(path as TMemberModalTab)}
					tabs={[
						{
							label: 'Задачи',
							path: 'tasks',
							count: progress.total || undefined,
						},
						{ label: 'Сферы интересов', path: 'spheres' },
						{
							label: 'Артефакты',
							path: 'artifacts',
							count: memberArtifacts.length || undefined,
						},
					]}
				/>
			</div>

			{tab === 'tasks' &&
				(memberTasks.length > 0 ? (
					<ul className={styles.member__tasks}>
						{memberTasks.map((task) => (
							<li className={styles.member__task} key={task.id}>
								<div className={styles.member__taskmain}>
									<p className={styles.member__tasktitle}>{task.title}</p>
									<p className={styles.member__taskmeta}>
										до {formatTaskDate(task.dueAt)}
									</p>
								</div>
								<div className={styles.member__taskaside}>
									<TaskStatusBadge status={task.status} />
									{task.activitySphereIds.length > 0 && (
										<div
											className={styles.member__taskspheres}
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
							</li>
						))}
					</ul>
				) : (
					<Notice
						type='info'
						title='Нет назначенных задач'
						text='Этому участнику пока не назначены задачи на доске команды.'
					/>
				))}

			{tab === 'spheres' && (
				<MemberSphereInterestsChart memberTasks={memberTasks} />
			)}

			{tab === 'artifacts' &&
				(memberArtifacts.length > 0 ? (
					<ul className={fileStyles.files}>
						{memberArtifacts.map((item) => {
							const extension =
								item.file.name.split('.').pop()?.toUpperCase() || 'FILE';

							return (
								<li
									className={fileStyles.file}
									key={`${item.taskId}-${item.file.id}`}>
									<span className={fileStyles.file__icon}>{extension}</span>
									<div className={fileStyles.file__main}>
										<p className={fileStyles.file__name}>{item.file.name}</p>
										<p className={fileStyles.file__meta}>
											{item.file.size} · {item.file.uploadedAt} ·{' '}
											{item.taskTitle}
										</p>
									</div>
									<Button
										text='Скачать'
										color='blue'
										onClick={() => openArtifact(item.file.url)}
									/>
								</li>
							);
						})}
					</ul>
				) : (
					<Notice
						type='info'
						title='Нет загруженных артефактов'
						text='Файлы, которые участник прикрепит к своим задачам, появятся здесь.'
					/>
				))}
		</div>
	);
};