import type { FC, ReactElement } from 'react';

import type { TTaskActivitySphereId } from '../../Workflow/types/tasks';
import { Tooltip } from '../../../shared/components/Tooltip/ui/tooltip';
import { useSelector } from '../../../store/store';
import { selectWorkflowActivitySphereTitle } from '../../../store/workflow/selectors';

interface IExpertSphereTooltipProps {
	sphereId: TTaskActivitySphereId;
	children: ReactElement;
}

export const ExpertSphereTooltip: FC<IExpertSphereTooltipProps> = ({
	sphereId,
	children,
}) => {
	const title = useSelector((state) =>
		selectWorkflowActivitySphereTitle(state, sphereId)
	);

	return (
		<Tooltip placement='top-start' content={title}>
			{children}
		</Tooltip>
	);
};