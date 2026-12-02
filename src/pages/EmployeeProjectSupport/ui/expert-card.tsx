import type { FC } from 'react';

import { Badge } from '../../../shared/components/Badge/ui/badge';
import userIcon from '../../../shared/images/icons/accent-grey/user.svg';
import { TaskActivitySphereIcon } from '../../Workflow/ui/task-activity-sphere-icon';
import { ExpertSphereTooltip } from './expert-sphere-tooltip';
import { interactionFormatOptions, studentHelpTypeOptions } from '../lib/constants';
import type { IExpertCardProfile } from '../lib/expert-profile';

import styles from '../styles/expert-card.module.scss';

interface IExpertCardProps {
	profile: IExpertCardProfile;
	showStatus?: boolean;
}

export const ExpertCard: FC<IExpertCardProps> = ({
	profile,
	showStatus = false,
}) => {
	const expertiseSphereIds = [...profile.expertiseAreaIds].sort(
		(left, right) => left - right
	);

	const helpLabels = studentHelpTypeOptions
		.filter((item) => profile.helpTypeIds.includes(item.id))
		.map((item) => item.name);

	const interactionFormatLabels = interactionFormatOptions
		.filter((item) => profile.interactionFormatIds.includes(item.id))
		.map((item) => item.name);

	const isPublished = profile.readyToConsult;
	const experience = profile.experienceDescription.trim();
	const position = profile.position.trim();

	return (
		<article
			className={`${styles.expertCard} ${
				isPublished ? styles.expertCard_published : styles.expertCard_draft
			}`}>
			<div className={styles.expertCard__accent} aria-hidden />
			<header className={styles.expertCard__header}>
				<div className={styles.expertCard__avatar} aria-hidden>
					<img className={styles.expertCard__avatarIcon} src={userIcon} alt='' />
				</div>
				<div className={styles.expertCard__identity}>
					<p className={styles.expertCard__name}>{profile.fullName}</p>
					{position ? (
						<p className={styles.expertCard__position}>{position}</p>
					) : (
						<p className={styles.expertCard__position_muted}>Должность не указана</p>
					)}
				</div>
				{showStatus && (
					<div className={styles.expertCard__status}>
						<Badge
							text={isPublished ? 'Видна студентам' : 'Не публикуется'}
							color={isPublished ? 'green' : 'grey'}
							withDot
						/>
					</div>
				)}
			</header>

			<div className={styles.expertCard__body}>
				<div className={styles.expertCard__quoteWrap}>
					{expertiseSphereIds.length > 0 && (
						<div
							className={styles.expertCard__expertise}
							aria-label='Области экспертизы'>
							{expertiseSphereIds.map((sphereId) => (
								<ExpertSphereTooltip key={sphereId} sphereId={sphereId}>
									<span className={styles.expertCard__sphereTrigger}>
										<TaskActivitySphereIcon
											sphereId={sphereId}
											size='small'
											withTitle={false}
										/>
									</span>
								</ExpertSphereTooltip>
							))}
						</div>
					)}
					<div
						className={`${styles.expertCard__quote} ${
							expertiseSphereIds.length > 0
								? styles.expertCard__quote_withSpheres
								: ''
						}`}>
						<p
							className={`${styles.expertCard__experience} ${
								!experience ? styles.expertCard__experience_muted : ''
							}`}>
							{experience || '—'}
						</p>
					</div>
				</div>

				{helpLabels.length > 0 && (
					<div className={styles.expertCard__meta}>
						<div className={styles.expertCard__metaBlock}>
							<p className={styles.expertCard__fieldLabel}>Помощь</p>
							<ul className={styles.expertCard__helpList}>
								{helpLabels.map((label) => (
									<li key={label}>{label}</li>
								))}
							</ul>
						</div>
					</div>
				)}

				<div className={styles.expertCard__field}>
					<p className={styles.expertCard__fieldLabel}>Подразделение</p>
					<p className={styles.expertCard__department}>{profile.department}</p>
				</div>
			</div>

			<footer className={styles.expertCard__footer}>
				<div className={styles.expertCard__footerRow}>
					<p className={styles.expertCard__fieldLabel}>Контакты</p>
					{interactionFormatLabels.length > 0 && (
						<div className={styles.expertCard__footerFormats}>
							{interactionFormatLabels.map((label) => (
								<Badge key={label} text={label} color='blue' />
							))}
						</div>
					)}
				</div>
				<p className={styles.expertCard__contacts}>
					{profile.contacts.trim() || '—'}
				</p>
			</footer>
		</article>
	);
};