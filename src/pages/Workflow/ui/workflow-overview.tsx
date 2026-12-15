import type { FC } from 'react';
import type { IOverviewMentor } from '../types/overview';
import type { ITaskMember } from '../types/tasks';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';
import {
	downloadWorkflowTaskArtifactAction,
	getWorkflowDashboardAction,
	getWorkflowRecentTeamArtifactsAction,
	getWorkflowTeamActivityAction,
} from '../../../store/workflow/actions';
import {
	getTeamSemesterEventsListAction,
	getWorkflowEventDetailAction,
} from '../../../store/workflow-events/actions';
import {
	selectWorkflowDashboardError,
	selectWorkflowDashboardLoaded,
	selectWorkflowDashboardLoading,
	selectWorkflowDashboardMyTasks,
	selectWorkflowDashboardStagesProgress,
	selectWorkflowDashboardTeamProgress,
	selectWorkflowRecentTeamArtifacts,
	selectWorkflowRecentTeamArtifactsError,
	selectWorkflowRecentTeamArtifactsLoaded,
	selectWorkflowRecentTeamArtifactsLoading,
	selectWorkflowTeamActivity,
	selectWorkflowTeamActivityError,
	selectWorkflowTeamActivityLoaded,
	selectWorkflowTeamActivityLoading,
	selectWorkflowTeamInfo,
	selectWorkflowTeamInfoError,
	selectWorkflowTeamProject,
} from '../../../store/workflow/selectors';
import type { IWorkflowTeamArtifact } from '../../../store/workflow/types';

import { Card, CardControl } from '../../../shared/components/Card/ui';
import { Button } from '../../../shared/components/Button/ui/button';
import { Badge } from '../../../shared/components/Badge/ui/badge';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { Modal } from '../../../shared/components/Modal/ui/modal';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import { buildWorkflowTabPath } from '../lib/routes';
import { getMemberRoleName } from '../lib/helpers';
import {
	isWorkflowStaffUser,
	isWorkflowTeamSemesterMentor,
} from '../lib/task-permissions';
import {
	formatEventSchedule,
	getEventStatus,
	getEventTypeColor,
	getEventTypeText,
	getOverviewEvents,
} from '../lib/events';
import {
	getWorkflowTeamMentorIds,
	mapWorkflowTeamInfoToTaskMembers,
	mapWorkflowTeamMentorToOverview,
} from '../lib/team-info';
import { resolveActorMemberRole } from '../lib/team-members';
import { getMemberNameParts } from '../lib/tasks';
import { getArtifactFileExtensionLabel } from '../lib/task-artifacts';
import {
	isTeamNotEnrolledOnProjectError,
	WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT,
} from '../lib/team-project-enrollment';
import { WorkflowOverviewHero } from './workflow-overview-hero';
import { WorkflowOverviewCardHeading } from './workflow-overview-card-heading';
import { WorkflowOverviewTaskCard } from './workflow-overview-task-card';
import { WorkflowEventDetail } from './workflow-event-detail';
import { WorkflowEventStatus } from './workflow-event-status';
import { WorkflowMemberModal } from './workflow-member-modal';
import { WorkflowMentorModal } from './workflow-mentor-modal';
import linkIcon from '../../../shared/images/icons/link.png';

import styles from '../styles/workflow.module.scss';
import eventsStyles from '../styles/events.module.scss';
import fileStyles from '../styles/tasks.module.scss';

const getThunkErrorText = (payload: unknown, fallback: string) =>
	typeof payload === 'string' && payload.trim() ? payload : fallback;

const formatRecentArtifactMeta = (artifact: IWorkflowTeamArtifact) =>
	[
		artifact.type === 'link' ? 'Ссылка' : artifact.sizeLabel,
		artifact.uploadedAt,
		artifact.authorFullName,
	]
		.filter(Boolean)
		.join(' · ');

export const WorkflowOverview: FC = () => {
	const { showToast } = useToast();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const user = useSelector((state) => state.user.user);
	const { group } = useSelector((state) => state.student);
	const team = group?.my_team ?? null;
	const teamSemesterId = useSelector((state) => state.workflow.teamSemesterId);
	const teamInfo = useSelector(selectWorkflowTeamInfo);
	const teamInfoError = useSelector(selectWorkflowTeamInfoError);
	const teamProject = useSelector(selectWorkflowTeamProject);
	const isLoadingDashboard = useSelector(selectWorkflowDashboardLoading);
	const dashboardLoaded = useSelector(selectWorkflowDashboardLoaded);
	const dashboardError = useSelector(selectWorkflowDashboardError);
	const myTasks = useSelector(selectWorkflowDashboardMyTasks);
	const teamProgress = useSelector(selectWorkflowDashboardTeamProgress);
	const stagesProgress = useSelector(selectWorkflowDashboardStagesProgress);
	const recentArtifacts = useSelector(selectWorkflowRecentTeamArtifacts);
	const isLoadingRecentArtifacts = useSelector(
		selectWorkflowRecentTeamArtifactsLoading
	);
	const recentArtifactsLoaded = useSelector(
		selectWorkflowRecentTeamArtifactsLoaded
	);
	const recentArtifactsError = useSelector(selectWorkflowRecentTeamArtifactsError);
	const teamActivity = useSelector(selectWorkflowTeamActivity);
	const isLoadingTeamActivity = useSelector(selectWorkflowTeamActivityLoading);
	const teamActivityLoaded = useSelector(selectWorkflowTeamActivityLoaded);
	const teamActivityError = useSelector(selectWorkflowTeamActivityError);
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
	const [selectedMember, setSelectedMember] = useState<ITaskMember | null>(
		null
	);
	const [selectedMentor, setSelectedMentor] = useState<IOverviewMentor | null>(
		null
	);
	const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

	useEffect(() => {
		if (!teamSemesterId) {
			return;
		}

		dispatch(getWorkflowDashboardAction());
		dispatch(getWorkflowRecentTeamArtifactsAction());
		dispatch(getWorkflowTeamActivityAction());
		void dispatch(getTeamSemesterEventsListAction({ teamSemesterId }));
	}, [dispatch, teamSemesterId]);

	const teamMembers = useMemo(
		() => mapWorkflowTeamInfoToTaskMembers(teamInfo),
		[teamInfo]
	);
	const teamMentors = teamInfo?.mentors ?? [];
	const teamMentorIds = useMemo(
		() => getWorkflowTeamMentorIds(teamInfo),
		[teamInfo]
	);
	const isMentorOverview = isWorkflowTeamSemesterMentor(user?.id, teamInfo);
	const showReviewTasks = isMentorOverview || isWorkflowStaffUser(user);

	const openLinkArtifact = (url: string) => {
		window.open(url, '_blank', 'noopener,noreferrer');
	};

	const handleDownloadArtifact = async (artifact: IWorkflowTeamArtifact) => {
		const result = await dispatch(
			downloadWorkflowTaskArtifactAction({
				taskId: artifact.taskId,
				artifactId: artifact.id,
				fileName: artifact.originalName || artifact.title,
			})
		);

		if (downloadWorkflowTaskArtifactAction.fulfilled.match(result)) {
			const objectUrl = URL.createObjectURL(result.payload.blob);
			const anchor = document.createElement('a');

			anchor.href = objectUrl;
			anchor.download = result.payload.fileName;
			anchor.rel = 'noopener';
			document.body.appendChild(anchor);
			anchor.click();
			anchor.remove();
			URL.revokeObjectURL(objectUrl);
			return;
		}

		if (downloadWorkflowTaskArtifactAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось скачать файл',
				text: getThunkErrorText(result.payload, 'Не удалось скачать файл'),
				type: 'error',
			});
		}
	};

	const projectTitle =
		teamProject?.title ||
		(teamInfo?.hasProject && teamInfo.project?.title) ||
		team?.project?.title ||
		'Проект команды';
	const projectCompany = teamProject?.company ?? '';
	const projectImageUrl = team?.project?.image_url ?? null;

	const myTasksCounter = useMemo(() => {
		const total = myTasks.length;
		const completed = myTasks.filter((task) => task.status === 'done').length;

		return { completed, total };
	}, [myTasks]);

	const isDashboardInitialLoading = isLoadingDashboard && !dashboardLoaded;
	const isRecentArtifactsInitialLoading =
		isLoadingRecentArtifacts && !recentArtifactsLoaded;
	const isTeamActivityInitialLoading =
		isLoadingTeamActivity && !teamActivityLoaded;
	const teamEvents = useMemo(() => {
		if (teamSemesterId !== teamCalendarSemesterId) {
			return [];
		}

		return teamCalendarEvents;
	}, [teamCalendarEvents, teamCalendarSemesterId, teamSemesterId]);
	const upcomingEvents = useMemo(
		() => getOverviewEvents(teamEvents, 4),
		[teamEvents]
	);
	const isEventsInitialLoading =
		Boolean(teamSemesterId) &&
		isLoadingTeamCalendar &&
		(!teamCalendarLoaded || teamSemesterId !== teamCalendarSemesterId);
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

	const goToWorkflowTab = (tab: string) => {
		if (!teamSemesterId) {
			return;
		}

		navigate(buildWorkflowTabPath(teamSemesterId, tab));
	};

	const isDashboardEnrollmentError = isTeamNotEnrolledOnProjectError(
		dashboardError
	);

	if (isDashboardEnrollmentError) {
		return (
			<div className={styles.page}>
				<Notice
					type='info'
					title='Проект не выбран'
					text={WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT}
				/>
			</div>
		);
	}

	return (
		<div className={styles.page}>
			{dashboardError && (
				<Notice type='error' title='Обзор проекта' text={dashboardError} />
			)}
			{teamInfoError && (
				<Notice type='error' title='Команда проекта' text={teamInfoError} />
			)}
			{isDashboardInitialLoading ? (
				<div className={styles.overviewLoader}>
					<Preloader />
				</div>
			) : (
			<div className={styles.overview}>
				<div className={styles.overview__main}>
					<WorkflowOverviewHero
						projectTitle={projectTitle}
						projectCompany={projectCompany}
						projectImageUrl={projectImageUrl}
						stagesProgress={stagesProgress}
						teamProgress={teamProgress}
						myTasksProgress={myTasksCounter}
						showMyProgress={!showReviewTasks}
					/>

					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title={showReviewTasks ? 'Задачи на проверке' : 'Мои задачи'}
							hint={
								showReviewTasks
									? 'Задачи команды, которые ждут вашей проверки'
									: 'Задачи, где вы назначены исполнителем'
							}
							counter={showReviewTasks ? undefined : myTasksCounter}
							counterLabel={
								showReviewTasks && myTasks.length > 0
									? String(myTasks.length)
									: undefined
							}
						/>
						{myTasks.length > 0 ? (
							<ul className={styles.overviewMyTasks}>
								{myTasks.map((task) => (
									<li key={task.id}>
										<WorkflowOverviewTaskCard task={task} />
									</li>
								))}
							</ul>
						) : (
							<Notice
								type='info'
								title={
									showReviewTasks
										? 'Нет задач на проверке'
										: 'Нет назначенных задач'
								}
								text={
									showReviewTasks
										? 'Когда команда отправит задачу на проверку, она появится в этом блоке.'
										: 'Когда вам назначат задачу исполнителем, она появится в этом блоке.'
								}
							/>
						)}
							<CardControl>
								<Button
									text='К доске задач'
									color='blue'
									withIcon={{
										type: 'next',
										color: 'white',
										position: 'right',
									}}
									onClick={() => goToWorkflowTab('tasks')}
								/>
							</CardControl>
						</Card>

					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title='Календарь мероприятий'
							hint='Ближайшие события команды'
						/>
						{teamCalendarError && (
							<Notice
								type='error'
								title='Мероприятия'
								text={teamCalendarError}
							/>
						)}
						{isEventsInitialLoading ? (
							<Preloader />
						) : upcomingEvents.length > 0 ? (
							<ul className={styles.feed}>
								{upcomingEvents.map((event) => {
									const typeColor = getEventTypeColor(event.type);
									const typeLabel =
										event.eventTypeTitle || getEventTypeText(event.type);

									return (
										<li key={event.id}>
											<button
												className={styles.event}
												type='button'
												onClick={() => setSelectedEventId(event.id)}>
												<span
													className={`${styles.event__mark} ${
														styles[`event__mark_color_${typeColor}`]
													}`}
												/>
												<div className={styles.event__main}>
													<p className={styles.event__title}>{event.title}</p>
													<p className={styles.event__meta}>
														{formatEventSchedule(event)}
													</p>
												</div>
												<div className={styles.event__aside}>
													<Badge text={typeLabel} color={typeColor} />
													<WorkflowEventStatus
														status={getEventStatus(event)}
													/>
												</div>
											</button>
										</li>
									);
								})}
							</ul>
						) : (
							<Notice
								type='info'
								title='Мероприятий пока нет'
								text='Ближайшие события команды появятся в этом блоке.'
							/>
						)}
						<CardControl>
							<Button
								text='Все мероприятия'
								color='blue'
								withIcon={{ type: 'next', color: 'white', position: 'right' }}
								onClick={() => goToWorkflowTab('events')}
							/>
						</CardControl>
					</Card>

					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title='Последние артефакты'
							hint='Файлы и ссылки, которые команда недавно добавила в задачи'
						/>
						{recentArtifactsError && (
							<Notice
								type='error'
								title='Последние артефакты'
								text={recentArtifactsError}
							/>
						)}
						{isRecentArtifactsInitialLoading ? (
							<Preloader />
						) : recentArtifacts.length > 0 ? (
							<ul className={fileStyles.files}>
								{recentArtifacts.map((artifact) => {
									const isLink = artifact.type === 'link';
									const extensionLabel = isLink
										? ''
										: getArtifactFileExtensionLabel({
												name: artifact.title,
												originalName: artifact.originalName,
										  });

									return (
										<li className={fileStyles.file} key={artifact.id}>
											{isLink ? (
												<span
													className={`${fileStyles.file__icon} ${fileStyles.file__icon_link}`}>
													<img src={linkIcon} alt='' />
												</span>
											) : (
												<span className={fileStyles.file__icon}>
													{extensionLabel}
												</span>
											)}
											<div className={fileStyles.file__main}>
												<p className={fileStyles.file__name}>
													{artifact.title}
												</p>
												<p className={fileStyles.file__meta}>
													{formatRecentArtifactMeta(artifact)}
												</p>
											</div>
											<Button
												text={isLink ? 'Открыть' : 'Скачать'}
												color='blue'
												onClick={() =>
													isLink
														? openLinkArtifact(artifact.url)
														: void handleDownloadArtifact(artifact)
												}
											/>
										</li>
									);
								})}
							</ul>
						) : (
							!recentArtifactsError && (
								<Notice
									type='info'
									title='Артефактов пока нет'
									text='Когда команда добавит файлы или ссылки в задачи, они появятся здесь.'
								/>
							)
						)}
						<CardControl>
							<Button
								text='Все артефакты'
								color='blue'
								withIcon={{ type: 'next', color: 'white', position: 'right' }}
								onClick={() => goToWorkflowTab('materials')}
							/>
						</CardControl>
					</Card>

					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title='Активность команды'
							hint='Последние действия участников'
						/>
						{teamActivityError && (
							<Notice
								type='error'
								title='Активность команды'
								text={teamActivityError}
							/>
						)}
						{isTeamActivityInitialLoading ? (
							<div className={styles.overviewLoader}>
								<Preloader />
							</div>
						) : teamActivity.length > 0 ? (
							<ul className={styles.activity}>
								{teamActivity.map((item) => {
									const { firstName, lastName } = getMemberNameParts(
										item.actorName
									);
									const memberRole = resolveActorMemberRole(
										item.actorId,
										group,
										teamMembers,
										teamMentorIds
									);

									return (
										<li className={styles.activity__item} key={item.id}>
											<TeamAvatar
												firstName={firstName}
												lastName={lastName}
												memberRole={memberRole}
											/>
											<div className={styles.activity__body}>
												<p className={styles.activity__text}>
													<span>{item.actorName}</span> {item.text}
												</p>
												<p className={styles.activity__time}>
													{item.createdAt}
												</p>
											</div>
										</li>
									);
								})}
							</ul>
						) : (
							!teamActivityError && (
								<Notice
									type='info'
									title='Активность'
									text='Здесь появятся последние действия команды по задачам.'
								/>
							)
						)}
					</Card>
				</div>

				<aside className={styles.overview__aside}>
					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title='Команда проекта'
							hint={
								isMentorOverview
									? 'Нажмите на участника, чтобы проверить его задачи и прогресс'
									: 'Нажмите на участника, чтобы увидеть его задачи'
							}
						/>
						{teamMembers.length > 0 ? (
							<ul className={styles.people}>
								{teamMembers.map((member) => {
									const { firstName, lastName } = getMemberNameParts(
										member.fullName
									);

									return (
										<li key={`${member.id}-${member.fullName}`}>
											<button
												className={`${styles.person} ${styles.person_button}`}
												type='button'
												onClick={() => setSelectedMember(member)}>
												<TeamAvatar
													firstName={firstName}
													lastName={lastName}
													memberRole={member.role}
												/>
												<div>
													<p className={styles.person__name}>
														{member.fullName}
													</p>
													<p className={styles.person__role}>
														{getMemberRoleName(member.role)}
													</p>
												</div>
											</button>
										</li>
									);
								})}
							</ul>
						) : (
							<Notice
								type='warning'
								title='Команда ещё не сформирована'
								text='Когда состав появится, участники отобразятся в этом блоке.'
							/>
						)}
					</Card>

					<Card className={styles.overviewPanel}>
						<WorkflowOverviewCardHeading
							title='Наставник'
							hint='Нажмите, чтобы открыть контакты'
						/>
						{teamMentors.length > 0 ? (
							<ul className={styles.people}>
								{teamMentors.map((mentor) => (
									<li key={mentor.id}>
										<button
											className={`${styles.person} ${styles.person_button}`}
											type='button'
											onClick={() =>
												setSelectedMentor(
													mapWorkflowTeamMentorToOverview(mentor)
												)
											}>
											<TeamAvatar
												firstName={mentor.firstName}
												lastName={mentor.lastName}
												memberRole='mentor'
											/>
											<div>
												<p className={styles.person__name}>
													{mentor.fullName}
												</p>
												<p className={styles.person__role}>
													{mentor.position || 'Наставник команды'}
												</p>
											</div>
										</button>
									</li>
								))}
							</ul>
						) : (
							<Notice
								type='info'
								title='Наставник не назначен'
								text='После назначения наставник появится в этом блоке.'
							/>
						)}
					</Card>
				</aside>
			</div>
			)}

			<Modal
				isOpen={Boolean(selectedMember)}
				onClose={() => setSelectedMember(null)}
				title='Участник команды'
				description='Задачи, прогресс, сферы интересов и загруженные артефакты'
				modalWidth='large'>
				{selectedMember && <WorkflowMemberModal member={selectedMember} />}
			</Modal>

			<Modal
				isOpen={Boolean(selectedMentor)}
				onClose={() => setSelectedMentor(null)}
				title='Наставник команды'
				description='Контактные данные и сведения о наставнике'>
				{selectedMentor && <WorkflowMentorModal mentor={selectedMentor} />}
			</Modal>

			<Modal
				isOpen={Boolean(selectedEventId)}
				onClose={() => setSelectedEventId(null)}
				title={selectedEvent?.title || selectedListEvent?.title}
				description='Карточка мероприятия'>
				{eventDetailError && (
					<Notice
						type='error'
						title='Карточка мероприятия'
						text={eventDetailError}
					/>
				)}
				{isLoadingEventDetail && !eventDetail && (
					<div className={eventsStyles.loader}>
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
