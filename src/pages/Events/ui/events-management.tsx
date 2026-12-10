import type { FC } from 'react';

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';
import { getWorkflowEventsListAction } from '../../../store/workflow-events/actions';
import { EMAINROUTES } from '../../../shared/utils/routes';

import { Card } from '../../../shared/components/Card/ui';
import { Button } from '../../../shared/components/Button/ui/button';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';

import { EventsManagementRow } from './events-management-row';

import styles from '../styles/events-management.module.scss';

export const EventsManagement: FC = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { items, isLoadingList, listLoaded, listError } = useSelector(
		(state) => state.workflowEvents
	);

	useEffect(() => {
		void dispatch(getWorkflowEventsListAction());
	}, [dispatch]);

	const isInitialLoading = isLoadingList && !listLoaded;

	return (
		<div className={styles.page}>
			<Card>
				<div className={styles.toolbar}>
					<p className={styles.subtitle}>
						Назначенные мероприятия для учебных групп и команд в текущем
						семестре
					</p>
					<Button
						type='button'
						text='Создать мероприятие'
						color='blue'
						withIcon={{ type: 'add', color: 'white', position: 'left' }}
						onClick={() => navigate(`/${EMAINROUTES.EVENTS}/create`)}
					/>
				</div>

				{listError && (
					<Notice type='error' title='Мероприятия' text={listError} />
				)}

				{isInitialLoading ? (
					<div className={styles.loader}>
						<Preloader />
					</div>
				) : items.length > 0 ? (
					<ul className={styles.list}>
						{items.map((event) => (
							<EventsManagementRow key={event.id} event={event} />
						))}
					</ul>
				) : (
					!listError && (
						<Notice
							type='info'
							title='Мероприятий пока нет'
							text='Создайте первое мероприятие и назначьте его учебным группам или командам.'
						/>
					)
				)}
			</Card>
		</div>
	);
};