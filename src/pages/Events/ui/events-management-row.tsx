import type { FC } from 'react';
import type { IWorkflowEventListItem } from '../../../store/workflow-events/types';

import { Badge } from '../../../shared/components/Badge/ui/badge';

import {
	formatWorkflowEventListSchedule,
	getWorkflowEventListStatusColor,
	getWorkflowEventListStatusLabel,
} from '../lib/format-event-list';

import styles from '../styles/events-management.module.scss';

interface IEventsManagementRowProps {
	event: IWorkflowEventListItem;
	onOpen?: (event: IWorkflowEventListItem) => void;
}

export const EventsManagementRow: FC<IEventsManagementRowProps> = ({
	event,
	onOpen,
}) => (
	<li>
		<button
			type='button'
			className={`${styles.row} ${
				event.status === 'cancelled' ? styles.row_cancelled : ''
			}`}
			onClick={() => onOpen?.(event)}>
			<div className={styles.row__main}>
				<p className={styles.row__title}>{event.title}</p>
				<p className={styles.row__meta}>
					{formatWorkflowEventListSchedule(event)}
				</p>
			</div>
			<div className={styles.row__aside}>
				<Badge text={event.eventType.title} color='purple' />
				<Badge
					text={getWorkflowEventListStatusLabel(event.status)}
					color={getWorkflowEventListStatusColor(event.status)}
				/>
			</div>
		</button>
	</li>
);