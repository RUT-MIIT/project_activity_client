import type { FC } from 'react';
import type { IWorkflowEventListItem } from '../../../store/workflow-events/types';

import { Badge } from '../../../shared/components/Badge/ui/badge';

import { getEventStatus, getEventTypeColor } from '../../Workflow/lib/events';
import { WorkflowEventStatus } from '../../Workflow/ui/workflow-event-status';
import {
	formatWorkflowEventListSchedule,
	mapWorkflowEventListItemToWorkflowEvent,
} from '../lib/format-event-list';

import styles from '../styles/events-management.module.scss';
import workflowStyles from '../../Workflow/styles/workflow.module.scss';

interface IEventsManagementRowProps {
	event: IWorkflowEventListItem;
	onOpen?: (event: IWorkflowEventListItem) => void;
}

export const EventsManagementRow: FC<IEventsManagementRowProps> = ({
	event,
	onOpen,
}) => {
	const workflowEvent = mapWorkflowEventListItemToWorkflowEvent(event);
	const typeColor = getEventTypeColor(workflowEvent.type);
	const displayStatus =
		event.status === 'completed' ? 'completed' : getEventStatus(workflowEvent);

	return (
		<li>
			<button
				type='button'
				className={`${workflowStyles.event} ${
					event.status === 'cancelled' ? styles.row_cancelled : ''
				}`}
				onClick={() => onOpen?.(event)}>
				<span
					className={`${workflowStyles.event__mark} ${
						workflowStyles[`event__mark_color_${typeColor}`]
					}`}
				/>
				<div className={workflowStyles.event__main}>
					<p className={workflowStyles.event__title}>{event.title}</p>
					<p className={workflowStyles.event__meta}>
						{formatWorkflowEventListSchedule(event)}
					</p>
				</div>
				<div className={workflowStyles.event__aside}>
					<Badge text={event.eventType.title} color={typeColor} />
					<WorkflowEventStatus status={displayStatus} />
				</div>
			</button>
		</li>
	);
};