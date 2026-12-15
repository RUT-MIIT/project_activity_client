import type { FC } from 'react';
import type { TEventsView } from '../types/events';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';
import {
	getTeamSemesterEventsListAction,
	getWorkflowEventDetailAction,
} from '../../../store/workflow-events/actions';

import { Card } from '../../../shared/components/Card/ui';
import { Modal } from '../../../shared/components/Modal/ui/modal';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { ViewSwitcher } from '../../../shared/components/ViewSwitcher/ui/view-switcher';

import {
	eventViewOptions,
	groupEventsByDay,
	parseDateKey,
	toDateKey,
} from '../lib/events';

import { WorkflowEventCalendar } from './workflow-event-calendar';
import { WorkflowEventDetail } from './workflow-event-detail';
import { WorkflowEventTimeline } from './workflow-event-timeline';

import pageStyles from '../styles/workflow.module.scss';
import styles from '../styles/events.module.scss';

const STORAGE_KEY = 'workflowEventsView';

const getStoredView = (): TEventsView => {
	const saved = localStorage.getItem(STORAGE_KEY);

	if (saved === 'timeline' || saved === 'calendar') {
		return saved;
	}

	return 'calendar';
};

export const WorkflowEvents: FC = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const teamSemesterId = useSelector((state) => state.workflow.teamSemesterId);
	const {
		teamCalendarEvents,
		isLoadingTeamCalendar,
		teamCalendarLoaded,
		teamCalendarError,
		teamCalendarSemesterId,
		eventDetail,
		eventDetailId,
		isLoadingEventDetail,
		eventDetailError,
	} = useSelector((state) => state.workflowEvents);

	const now = new Date();
	const [view, setView] = useState<TEventsView>(getStoredView);
	const [selectedDate, setSelectedDate] = useState(() => toDateKey(now));
	const [cursor, setCursor] = useState({
		year: now.getFullYear(),
		month: now.getMonth(),
	});
	const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

	const teamEvents = useMemo(() => {
		if (teamSemesterId !== teamCalendarSemesterId) {
			return [];
		}

		return teamCalendarEvents;
	}, [teamCalendarEvents, teamCalendarSemesterId, teamSemesterId]);

	useEffect(() => {
		if (!teamSemesterId) {
			return;
		}

		void dispatch(getTeamSemesterEventsListAction({ teamSemesterId }));
	}, [dispatch, teamSemesterId]);

	const eventsByDay = useMemo(() => groupEventsByDay(teamEvents), [teamEvents]);
	const selectedListEvent =
		teamEvents.find((event) => event.id === selectedEventId) || null;
	const selectedEvent =
		selectedEventId && eventDetailId === selectedEventId
			? eventDetail
			: selectedListEvent;

	useEffect(() => {
		if (!selectedEventId) {
			return;
		}

		void dispatch(getWorkflowEventDetailAction(selectedEventId));
	}, [dispatch, selectedEventId]);

	const isInitialLoading =
		Boolean(teamSemesterId) &&
		isLoadingTeamCalendar &&
		(!teamCalendarLoaded || teamSemesterId !== teamCalendarSemesterId);

	const handleSelectDate = (key: string) => {
		const date = parseDateKey(key);

		setSelectedDate(key);
		setCursor({ year: date.getFullYear(), month: date.getMonth() });
	};

	const handlePrevMonth = () => {
		setCursor((current) => {
			const date = new Date(current.year, current.month - 1, 1);

			return { year: date.getFullYear(), month: date.getMonth() };
		});
	};

	const handleNextMonth = () => {
		setCursor((current) => {
			const date = new Date(current.year, current.month + 1, 1);

			return { year: date.getFullYear(), month: date.getMonth() };
		});
	};

	const handleToday = () => {
		const today = new Date();

		setCursor({ year: today.getFullYear(), month: today.getMonth() });
		setSelectedDate(toDateKey(today));
	};

	return (
		<div className={pageStyles.page}>
			<Card
				title='Календарь мероприятий'
				subtitle='События команды, контрольные точки и оценочные процедуры.'>
				<div className={styles.toolbar}>
					{view === 'timeline' && (
						<p className={styles.toolbar__title}>Все мероприятия команды</p>
					)}
					<ViewSwitcher<TEventsView>
						options={eventViewOptions}
						defaultView={view}
						storageKey={STORAGE_KEY}
						onChange={setView}
					/>
				</div>

				{teamCalendarError && (
					<Notice type='error' title='Мероприятия' text={teamCalendarError} />
				)}

				{isInitialLoading ? (
					<div className={styles.loader}>
						<Preloader />
					</div>
				) : (
					<>
						{view === 'calendar' && (
							<WorkflowEventCalendar
								year={cursor.year}
								month={cursor.month}
								selectedDate={selectedDate}
								eventsByDay={eventsByDay}
								onSelectDate={handleSelectDate}
								onOpenEvent={(event) => setSelectedEventId(event.id)}
								onPrevMonth={handlePrevMonth}
								onNextMonth={handleNextMonth}
								onToday={handleToday}
							/>
						)}

						{view === 'timeline' && (
							<WorkflowEventTimeline
								events={teamEvents}
								selectedDate={selectedDate}
								onOpenEvent={(event) => setSelectedEventId(event.id)}
							/>
						)}
					</>
				)}
			</Card>

			<Modal
				isOpen={Boolean(selectedEventId)}
				onClose={() => setSelectedEventId(null)}
				title={selectedEvent?.title || selectedListEvent?.title}
				description='Карточка мероприятия'>
				{eventDetailError && (
					<Notice type='error' title='Карточка мероприятия' text={eventDetailError} />
				)}
				{isLoadingEventDetail && !eventDetail && (
					<div className={styles.loader}>
						<Preloader />
					</div>
				)}
				{selectedEvent && (
					<WorkflowEventDetail
						event={selectedEvent}
						onOpenModule={(path) => {
							setSelectedEventId(null);
							navigate(path);
						}}
					/>
				)}
			</Modal>
		</div>
	);
};