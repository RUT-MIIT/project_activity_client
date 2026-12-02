import type { FC } from 'react';
import type { TTaskStatus } from '../types/tasks';

import { Badge } from '../../../shared/components/Badge/ui/badge';
import { useSelector } from '../../../store/store';
import { selectWorkflowTaskStatusLabel } from '../../../store/workflow/selectors';

import { getTaskStatusColor } from '../lib/tasks';

interface ITaskStatusBadgeProps {
	status: TTaskStatus;
}

export const TaskStatusBadge: FC<ITaskStatusBadgeProps> = ({ status }) => {
	const label = useSelector((state) =>
		selectWorkflowTaskStatusLabel(state, status)
	);

	return <Badge text={label} color={getTaskStatusColor(status)} />;
};