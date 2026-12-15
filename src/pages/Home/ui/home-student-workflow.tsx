import type { FC } from 'react';
import type { IStudentWorkflowSummaryDto } from '../../../shared/api/workflow';
import type { IProjectTaskDashboardProgressDto } from '../../../store/workflow/types';

import { useNavigate } from 'react-router-dom';

import { useSelector } from '../../../store/store';
import { Button } from '../../../shared/components/Button/ui/button';
import { Card, CardControl } from '../../../shared/components/Card/ui';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { formatTaskCountLabel } from '../../Workflow/lib/dashboard';
import { buildWorkflowTabPath } from '../../Workflow/lib/routes';

import styles from '../styles/home-student-workflow.module.scss';

interface IHomeStudentWorkflowProps {
	summary: IStudentWorkflowSummaryDto;
	projectCompany: string;
}

const ProgressStat: FC<{
	label: string;
	progress: IProjectTaskDashboardProgressDto;
}> = ({ label, progress }) => (
	<div className={styles.stat}>
		<div className={styles.stat__head}>
			<p className={styles.stat__label}>{label}</p>
			<span
				className={`${styles.stat__percent} ${
					progress.progress_percent === 0 ? styles.stat__percent_muted : ''
				}`}>
				{progress.progress_percent}%
			</span>
		</div>
		<p className={styles.stat__meta}>
			{progress.completed_tasks} из {progress.total_tasks}{' '}
			{formatTaskCountLabel(progress.total_tasks)}
		</p>
		<ProgressBar
			value={progress.completed_tasks}
			max={progress.total_tasks || 1}
		/>
	</div>
);

export const HomeStudentWorkflow: FC<IHomeStudentWorkflowProps> = ({
	summary,
	projectCompany,
}) => {
	const navigate = useNavigate();
	const { group } = useSelector((state) => state.student);
	const team = summary.team;

	if (!team) {
		return null;
	}

	const groupProject = group?.my_team?.project;
	const summaryProject = team.project;
	const projectTitle = summaryProject?.title || 'Проект команды';
	const projectImageUrl =
		summaryProject?.image_url ||
		(groupProject && groupProject.id === summaryProject?.id
			? groupProject.image_url
			: null);

	return (
		<Card className={styles.panel}>
			<div className={styles.head}>
				<div
					className={`${styles.cover} ${
						projectImageUrl ? styles.cover_hasImage : ''
					}`}
					style={
						projectImageUrl
							? { backgroundImage: `url(${projectImageUrl})` }
							: undefined
					}
					aria-hidden
				/>
				<div className={styles.intro}>
					<h2 className={styles.title}>{projectTitle}</h2>
					{projectCompany && (
						<p className={styles.customer}>{projectCompany}</p>
					)}
				</div>
			</div>

			<div className={styles.stats}>
				<ProgressStat label='Прогресс команды' progress={summary.team_progress} />
				<ProgressStat label='Мой прогресс' progress={summary.my_progress} />
			</div>

			<CardControl>
				<Button
					text='Открыть проект'
					color='blue'
					withIcon={{ type: 'next', color: 'white', position: 'right' }}
					onClick={() => navigate(buildWorkflowTabPath(team.id, 'overview'))}
				/>
			</CardControl>
		</Card>
	);
};
