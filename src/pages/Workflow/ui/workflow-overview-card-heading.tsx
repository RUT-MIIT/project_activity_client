import type { FC } from 'react';

import { Tooltip } from '../../../shared/components/Tooltip/ui/tooltip';

import taskStyles from '../styles/tasks.module.scss';
import styles from '../styles/workflow.module.scss';

interface IWorkflowOverviewCardHeadingProps {
	title: string;
	hint: string;
	counter?: {
		completed: number;
		total: number;
	};
	counterLabel?: string;
}

export const WorkflowOverviewCardHeading: FC<
	IWorkflowOverviewCardHeadingProps
> = ({ title, hint, counter, counterLabel }) => {
	const infoButton = (
		<button
			type='button'
			className={taskStyles.summary__info}
			aria-label={hint}
			title={hint}
		/>
	);

	return (
		<div className={styles.overviewCardHeading}>
			<h2 className={styles.overviewCardTitle}>{title}</h2>
			{typeof document !== 'undefined' &&
			document.getElementById('tooltip-root') ? (
				<Tooltip content={hint} placement='top'>
					{infoButton}
				</Tooltip>
			) : (
				infoButton
			)}
			{counterLabel ? (
				<span className={styles.overviewCardCounter}>{counterLabel}</span>
			) : (
				counter &&
				counter.total > 0 && (
					<span className={styles.overviewCardCounter}>
						{counter.completed} из {counter.total}
					</span>
				)
			)}
		</div>
	);
};