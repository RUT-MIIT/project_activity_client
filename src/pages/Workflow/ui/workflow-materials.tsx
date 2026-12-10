import type { FC } from 'react';
import type { IWorkflowTeamArtifact } from '../../../store/workflow/types';

import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from '../../../store/store';
import {
	downloadWorkflowTaskArtifactAction,
	getWorkflowTeamArtifactsAction,
} from '../../../store/workflow/actions';
import {
	selectWorkflowTeamArtifacts,
	selectWorkflowTeamArtifactsError,
	selectWorkflowTeamArtifactsLoaded,
	selectWorkflowTeamArtifactsLoading,
} from '../../../store/workflow/selectors';

import { Card } from '../../../shared/components/Card/ui';
import { Button } from '../../../shared/components/Button/ui/button';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import { getMemberRoleName } from '../lib/helpers';
import { mapGroupToTaskMembers } from '../lib/team-members';
import { getArtifactFileExtensionLabel } from '../lib/task-artifacts';

import linkIcon from '../../../shared/images/icons/link.png';

import styles from '../styles/workflow.module.scss';

const getNameParts = (fullName: string) => {
	const parts = fullName.trim().split(/\s+/);
	const lastName = parts[0] ?? '';
	const firstName = parts[1] ?? '';

	return { firstName, lastName };
};

const getThunkErrorText = (payload: unknown, fallback: string) =>
	typeof payload === 'string' && payload.trim() ? payload : fallback;

export const WorkflowMaterials: FC = () => {
	const { showToast } = useToast();
	const dispatch = useDispatch();
	const { group } = useSelector((state) => state.student);
	const artifacts = useSelector(selectWorkflowTeamArtifacts);
	const isLoading = useSelector(selectWorkflowTeamArtifactsLoading);
	const loaded = useSelector(selectWorkflowTeamArtifactsLoaded);
	const error = useSelector(selectWorkflowTeamArtifactsError);
	const members = useMemo(() => mapGroupToTaskMembers(group), [group]);

	useEffect(() => {
		dispatch(getWorkflowTeamArtifactsAction());
	}, [dispatch]);

	const resolveAuthorRole = (authorId: number) =>
		members.find((member) => member.id === authorId)?.role ?? 'member';

	const openLink = (url: string) => {
		window.open(url, '_blank', 'noopener,noreferrer');
	};

	const handleDownload = async (artifact: IWorkflowTeamArtifact) => {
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
			showToast({
				title: 'Не удалось скачать файл',
				text: getThunkErrorText(result.payload, 'Не удалось скачать файл'),
				type: 'error',
			});
		}
	};

	const isInitialLoading = isLoading && !loaded;

	return (
		<div className={styles.page}>
			<Card
				title='Артефакты проекта'
				subtitle='Файлы и ссылки из задач команды, от новых к старым.'>
				{error && (
					<Notice type='error' title='Артефакты проекта' text={error} />
				)}
				{isInitialLoading ? (
					<Preloader />
				) : artifacts.length > 0 ? (
					<ul className={styles.list}>
						{artifacts.map((artifact) => {
							const { firstName, lastName } = getNameParts(
								artifact.authorFullName
							);
							const authorRole = resolveAuthorRole(artifact.authorId);
							const isLink = artifact.type === 'link';
							const extensionLabel = isLink
								? ''
								: getArtifactFileExtensionLabel({
										name: artifact.title,
										originalName: artifact.originalName,
								  });

							return (
								<li className={styles.list__item} key={artifact.id}>
									<div className={styles.list__main}>
										{isLink ? (
											<span
												className={`${styles.list__icon} ${styles.list__icon_link}`}>
												<img src={linkIcon} alt='' />
											</span>
										) : (
											<span className={styles.list__icon}>
												{extensionLabel}
											</span>
										)}
										<div className={styles.list__file}>
											<p className={styles.list__title}>{artifact.title}</p>
											<p className={styles.list__meta}>
												{[
													isLink ? 'Ссылка' : artifact.sizeLabel,
													artifact.uploadedAt,
													`задача: ${artifact.taskTitle}`,
												]
													.filter(Boolean)
													.join(' · ')}
											</p>
										</div>
									</div>
									<div className={styles.list__uploader}>
										<TeamAvatar
											firstName={firstName}
											lastName={lastName}
											memberRole={authorRole}
										/>
										<div className={styles.list__info}>
											<p className={styles.list__author}>
												{artifact.authorFullName}
											</p>
											<p className={styles.list__meta}>
												{getMemberRoleName(authorRole)}
											</p>
										</div>
									</div>
									<div className={styles.list__action}>
										<Button
											text={isLink ? 'Открыть' : 'Скачать'}
											color='blue'
											width='full'
											onClick={() =>
												isLink
													? openLink(artifact.url)
													: void handleDownload(artifact)
											}
										/>
									</div>
								</li>
							);
						})}
					</ul>
				) : (
					!error && (
						<Notice
							type='info'
							title='Артефактов пока нет'
							text='Когда команда добавит файлы или ссылки в задачи, они появятся в этом списке.'
						/>
					)
				)}
			</Card>
		</div>
	);
};