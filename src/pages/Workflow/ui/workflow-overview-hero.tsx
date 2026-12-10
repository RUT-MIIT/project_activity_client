import type { FC } from 'react';
import type {
	IProjectTaskDashboardProgressDto,
	IProjectTaskDashboardStageProgressDto,
} from '../../../store/workflow/types';

import { Button } from '../../../shared/components/Button/ui/button';
import { getPercent } from '../../../shared/components/ProgressBar/lib/helpers';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { Notice } from '../../../shared/components/Notice/ui/notice';

import { formatTaskCountLabel } from '../lib/dashboard';

import styles from '../styles/workflow.module.scss';

type WorkflowOverviewMyTasksProgress = {
	completed: number;
	total: number;
};

type WorkflowOverviewHeroProps = {
	projectTitle: string;
	projectCompany: string;
	projectImageUrl?: string | null;
	stagesProgress: IProjectTaskDashboardStageProgressDto[];
	teamProgress: IProjectTaskDashboardProgressDto;
	myTasksProgress: WorkflowOverviewMyTasksProgress;
	showMyProgress?: boolean;
	onOpenProjectInfo: () => void;
};

const getStageShortTitle = (title: string) => {
	const withoutNumber = title.replace(/^\d+\.\s*/, '').trim();

	return withoutNumber || title;
};

const getStageChartValue = (
	stage: IProjectTaskDashboardStageProgressDto
) => {
	if (stage.total_tasks === 0) {
		return '—';
	}

	return `${stage.progress_percent}%`;
};

export const WorkflowOverviewHero: FC<WorkflowOverviewHeroProps> = ({
	projectTitle,
	projectCompany,
	projectImageUrl,
	stagesProgress,
	teamProgress,
	myTasksProgress,
	showMyProgress = true,
	onOpenProjectInfo,
}) => {
	const hasStages = stagesProgress.length > 0;
	const myProgressPercent = getPercent(
		myTasksProgress.completed,
		myTasksProgress.total
	);

	return (
		<div className={styles.hero}>
			<div className={styles.hero__header}>
				<div
					className={`${styles.hero__cover} ${
						projectImageUrl ? styles.hero__cover_hasImage : ''
					}`}
					style={
						projectImageUrl
							? { backgroundImage: `url(${projectImageUrl})` }
							: undefined
					}
					aria-hidden
				/>
				<div className={styles.hero__intro}>
					<h2 className={styles.hero__title}>{projectTitle}</h2>
					{projectCompany && (
						<p className={styles.hero__meta}>{projectCompany}</p>
					)}
				</div>
				<Button
					text='Подробнее о проекте'
					color='blue'
					withIcon={{ type: 'next', color: 'white', position: 'right' }}
					onClick={onOpenProjectInfo}
				/>
			</div>

			<div className={styles.hero__metrics}>
				<div className={styles.hero__statsCard}>
					<div className={styles.hero__statBlock}>
						<div className={styles.hero__statHead}>
							<p className={styles.hero__statLabel}>Прогресс команды</p>
							<span
								className={`${styles.hero__statPercent} ${
									teamProgress.progress_percent === 0
										? styles.hero__statPercent_muted
										: ''
								}`}>
								{teamProgress.progress_percent}%
							</span>
						</div>
						<p className={styles.hero__statMeta}>
							{teamProgress.completed_tasks} из {teamProgress.total_tasks}{' '}
							{formatTaskCountLabel(teamProgress.total_tasks)}
						</p>
						<ProgressBar
							value={teamProgress.completed_tasks}
							max={teamProgress.total_tasks || 1}
						/>
					</div>
					{showMyProgress && (
						<>
							<div className={styles.hero__statDivider} aria-hidden />
							<div className={styles.hero__statBlock}>
								<div className={styles.hero__statHead}>
									<p className={styles.hero__statLabel}>Мой прогресс</p>
									<span
										className={`${styles.hero__statPercent} ${
											myProgressPercent === 0
												? styles.hero__statPercent_muted
												: ''
										}`}>
										{myProgressPercent}%
									</span>
								</div>
								<p className={styles.hero__statMeta}>
									{myTasksProgress.completed} из {myTasksProgress.total}{' '}
									{formatTaskCountLabel(myTasksProgress.total)}
								</p>
								<ProgressBar
									value={myTasksProgress.completed}
									max={myTasksProgress.total || 1}
								/>
							</div>
						</>
					)}
				</div>

				{hasStages ? (
					<div
						className={styles.hero__chart}
						role='group'
						aria-label='Прогресс по этапам'>
						<p className={styles.hero__chartTitle}>Прогресс по этапам</p>
						<ul className={styles.hero__chartList}>
							{stagesProgress.map((stage) => {
								const hasTasks = stage.total_tasks > 0;

								return (
									<li
										key={stage.id}
										className={styles.hero__chartRow}
										title={
											hasTasks
												? `${stage.title}: ${stage.completed_tasks} из ${stage.total_tasks}`
												: `${stage.title}: задач пока нет`
										}>
										<span className={styles.hero__chartLabel}>
											<span className={styles.hero__chartPosition}>
												{stage.position}
											</span>
											<span className={styles.hero__chartName}>
												{getStageShortTitle(stage.title)}
											</span>
										</span>
										<div className={styles.hero__chartBarTrack}>
											<div
												className={`${styles.hero__chartBarFill} ${
													!hasTasks
														? styles.hero__chartBarFill_empty
														: ''
												}`}
												style={{
													width: hasTasks
														? `${stage.progress_percent}%`
														: '0%',
												}}
											/>
										</div>
										<span
											className={`${styles.hero__chartValue} ${
												!hasTasks ? styles.hero__chartValue_muted : ''
											}`}>
											{getStageChartValue(stage)}
										</span>
									</li>
								);
							})}
						</ul>
					</div>
				) : (
					<Notice
						type='info'
						title='Этапы не настроены'
						text='Прогресс по этапам появится после настройки набора этапов проекта.'
					/>
				)}
			</div>
		</div>
	);
};