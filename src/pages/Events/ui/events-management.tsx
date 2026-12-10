import type { FC } from 'react';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from '../../../store/store';
import { getWorkflowEventsListAction } from '../../../store/workflow-events/actions';

import { Card } from '../../../shared/components/Card/ui';
import { Button } from '../../../shared/components/Button/ui/button';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { Modal } from '../../../shared/components/Modal/ui/modal';

import { EventsManagementRow } from './events-management-row';

import styles from '../styles/events-management.module.scss';

export const EventsManagement: FC = () => {
	const dispatch = useDispatch();
	const { items, isLoadingList, listLoaded, listError } = useSelector(
		(state) => state.workflowEvents
	);
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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
						onClick={() => setIsCreateModalOpen(true)}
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

			<Modal
				isOpen={isCreateModalOpen}
				onClose={() => setIsCreateModalOpen(false)}
				title='Новое мероприятие'
				description='Форма создания будет добавлена на следующем шаге.'>
				<Button
					type='button'
					text='Закрыть'
					color='cancel'
					onClick={() => setIsCreateModalOpen(false)}
				/>
			</Modal>
		</div>
	);
};