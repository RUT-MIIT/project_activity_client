import type { FC } from 'react';
import type { TTaskActivitySphereId } from '../types/tasks';

import sphere1 from '../../../shared/images/icons/sphere/1.png';
import sphere2 from '../../../shared/images/icons/sphere/2.png';
import sphere3 from '../../../shared/images/icons/sphere/3.png';
import sphere4 from '../../../shared/images/icons/sphere/4.png';
import sphere5 from '../../../shared/images/icons/sphere/5.png';
import sphere6 from '../../../shared/images/icons/sphere/6.png';
import sphere7 from '../../../shared/images/icons/sphere/7.png';
import sphere8 from '../../../shared/images/icons/sphere/8.png';

import { useSelector } from '../../../store/store';
import { selectWorkflowActivitySphereTitle } from '../../../store/workflow/selectors';
import { Tooltip } from '../../../shared/components/Tooltip/ui/tooltip';

import styles from '../styles/task-activity-sphere-icon.module.scss';

const sphereIcons: Record<TTaskActivitySphereId, string> = {
	1: sphere1,
	2: sphere2,
	3: sphere3,
	4: sphere4,
	5: sphere5,
	6: sphere6,
	7: sphere7,
	8: sphere8,
};

interface ITaskActivitySphereIconProps {
	sphereId: TTaskActivitySphereId;
	size?: 'default' | 'small';
	className?: string;
	/** @deprecated Подсказка с названием сферы показывается всегда при наведении */
	withTitle?: boolean;
}

export const TaskActivitySphereIcon: FC<ITaskActivitySphereIconProps> = ({
	sphereId,
	size = 'default',
	className = '',
}) => {
	const sizeClass = size === 'small' ? styles.icon_small : '';
	const sphereTitle = useSelector((state) =>
		selectWorkflowActivitySphereTitle(state, sphereId)
	);
	const label = sphereTitle || `Сфера ${sphereId}`;

	const icon = (
		<span
			className={`${styles.icon} ${sizeClass} ${className}`.trim()}
			style={{ backgroundImage: `url(${sphereIcons[sphereId]})` }}
			aria-hidden
		/>
	);

	const tooltipRoot =
		typeof document !== 'undefined'
			? document.getElementById('tooltip-root')
			: null;

	if (!tooltipRoot) {
		return (
			<span className={styles.iconWrap} title={label}>
				{icon}
			</span>
		);
	}

	return (
		<Tooltip content={label} placement='top'>
			{icon}
		</Tooltip>
	);
};