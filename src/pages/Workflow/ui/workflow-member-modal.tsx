import type { FC } from 'react';
import type { ITaskMember } from '../types/tasks';
import type { IWorkflowTeamArtifact } from '../../../store/workflow/types';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from '../../../store/store';
import {
	downloadWorkflowTaskArtifactAction,
	getWorkflowMemberInfoAction,
} from '../../../store/workflow/actions';
import {
	selectWorkflowMemberInfo,
	selectWorkflowMemberInfoError,
	selectWorkflowMemberInfoLoading,
	selectWorkflowMemberInfoMemberId,
} from '../../../store/workflow/selectors';

import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { Button } from '../../../shared/components/Button/ui/button';
import { Tabs } from '../../../shared/components/Tabs/ui/tabs';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import { getMemberRoleName } from '../lib/helpers';
import { excludeArchivedTasks, getMemberNameParts } from '../lib/tasks';
import { getArtifactFileExtensionLabel } from '../lib/task-artifacts';

import { MemberSphereInterestsChart } from './member-sphere-interests-chart';
import { WorkflowOverviewTaskCard } from './workflow-overview-task-card';

import linkIcon from '../../../shared/images/icons/link.png';

import styles from '../styles/workflow.module.scss';
import fileStyles from '../styles/tasks.module.scss';

type TMemberModalTab = 'tasks' | 'spheres' | 'artifacts';

interface IWorkflowMemberModalProps {
	member: ITaskMember;
}

const openLinkArtifact = (url: string) => {
	window.open(url, '_blank', 'noopener,noreferrer');
};

export const WorkflowMemberModal: FC<IWorkflowMemberModalProps> = ({
	member,
}) => {
	const dispatch = useDispatch();
	const { showToast } = useToast();
	const [tab, setTab] = useState<TMemberModalTab>('tasks');
	const memberInfo = useSelector(selectWorkflowMemberInfo);
	const isLoading = useSelector(selectWorkflowMemberInfoLoading);
	const error = useSelector(selectWorkflowMemberInfoError);
	const loadedMemberId = useSelector(selectWorkflowMemberInfoMemberId);

	useEffect(() => {
		setTab('tasks');
		dispatch(getWorkflowMemberInfoAction(member.id));
	}, [dispatch, member.id]);

	const isReady =
		!isLoading &&
		memberInfo &&
		loadedMemberId === member.id &&
		!error;
	const { firstName, lastName } = getMemberNameParts(member.fullName);

	const memberTasks = isReady
		? excludeArchivedTasks(memberInfo.tasks)
		: [];
	const progress = isReady
		? memberInfo.progress
		: { total_tasks: 0, completed_tasks: 0, progress_percent: 0 };
	const memberArtifacts = isReady ? memberInfo.artifacts : [];
	const artifactsTotal = isReady ? memberInfo.artifactsTotal : 0;

	const handleDownloadFile = async (artifact: IWorkflowTeamArtifact) => {
		const result = await dispatch(
			downloadWorkflowTaskArtifactAction({
				taskId: artifact.taskId,
				artifactId: artifact.id,
				fileName: artifact.originalName || artifact.title,
			})
		);

		if (downloadWorkflowTaskArtifactAction.fulfilled.match(result)) {
			const objectUrl = URL.createObjectURL(result.payload.blob);
			const anchor = document.createElement('a');

			anchor.href = objectUrl;
			anchor.download = result.payload.fileName;
			anchor.rel = 'noopener';
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
			URL.revokeObjectURL(objectUrl);
			return;
		}

		if (downloadWorkflowTaskArtifactAction.rejected.match(result)) {
			const message =
				typeof result.payload === 'string' && result.payload
					? result.payload
					: 'Не удалось скачать файл';

			showToast({
				title: 'Не удалось скачать файл',
				text: message,
				type: 'error',
			});
		}
	};

	if (isLoading && loadedMemberId === member.id) {
		return (
			<div className={styles.member}>
				<Preloader />
			</div>
		);
	}

	if (error) {
		return (
			<Notice type='error' title='Участник команды' text={error} />
		);
	}

	if (!isReady) {
		return (
			<div className={styles.member}>
				<Preloader />
			</div>
		);
	}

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
						value={progress.completed_tasks}
						max={progress.total_tasks || 1}
						withInfo
						caption={`Выполнено ${progress.completed_tasks} из ${progress.total_tasks} задач (${progress.progress_percent}%)`}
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
							count: progress.total_tasks || undefined,
						},
						{ label: 'Сферы интересов', path: 'spheres' },
						{
							label: 'Артефакты',
							path: 'artifacts',
							count: artifactsTotal || undefined,
						},
					]}
				/>
			</div>

			{tab === 'tasks' &&
				(memberTasks.length > 0 ? (
					<ul className={styles.overviewMyTasks}>
						{memberTasks.map((task) => (
							<li key={task.id}>
								<WorkflowOverviewTaskCard task={task} />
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
						{memberArtifacts.map((artifact) => {
							const isLink = artifact.type === 'link';
							const extensionLabel = isLink
								? ''
								: getArtifactFileExtensionLabel({
										name: artifact.title,
										originalName: artifact.originalName,
								  });

							return (
								<li className={fileStyles.file} key={artifact.id}>
									{isLink ? (
										<span
											className={`${fileStyles.file__icon} ${fileStyles.file__icon_link}`}>
											<img src={linkIcon} alt='' />
										</span>
									) : (
										<span className={fileStyles.file__icon}>
											{extensionLabel}
										</span>
									)}
									<div className={fileStyles.file__main}>
										<p className={fileStyles.file__name}>{artifact.title}</p>
										<p className={fileStyles.file__meta}>
											{[
												isLink ? 'Ссылка' : artifact.sizeLabel,
												artifact.uploadedAt,
												artifact.taskTitle,
											]
												.filter(Boolean)
												.join(' · ')}
										</p>
									</div>
									<Button
										text={isLink ? 'Открыть' : 'Скачать'}
										color='blue'
										onClick={() =>
											isLink
												? openLinkArtifact(artifact.url)
												: void handleDownloadFile(artifact)
										}
									/>
								</li>
							);
						})}
					</ul>
				) : (
					<Notice
						type='info'
						title='Нет загруженных артефактов'
						text='Файлы и ссылки, которые участник прикрепит к задачам команды, появятся здесь.'
					/>
				))}
		</div>
	);
};