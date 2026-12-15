import type { FC } from 'react';
import type {
	ITaskFormValues,
	IWorkflowTask,
	TTaskActivitySphereId,
	TTaskStageId,
	TTaskStatus,
} from '../types/tasks';

import { useEffect, useMemo, useState } from 'react';

import { useDispatch, useSelector } from '../../../store/store';
import {
	createWorkflowTaskAction,
	getWorkflowTaskDetailAction,
	getWorkflowTasksAction,
	updateWorkflowTaskAction,
	updateWorkflowTaskStageAction,
} from '../../../store/workflow/actions';
import {
	selectWorkflowOutOfSetTasks,
	selectWorkflowStages,
	selectWorkflowTasks,
	selectWorkflowTasksError,
	selectWorkflowIsUpdatingTask,
	selectWorkflowTasksLoaded,
	selectWorkflowTasksLoading,
	selectWorkflowTeamInfo,
} from '../../../store/workflow/selectors';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';

import { Modal } from '../../../shared/components/Modal/ui/modal';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { Checkbox } from '../../../shared/components/Checkbox/ui/checkbox';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import { workflowTeamTasksSubtitle } from '../lib/task-board-hints';
import { pickWorkflowTaskMembers } from '../lib/team-members';
import {
	getMemberProgress,
	getOverallTaskProgress,
	getTaskBoardStats,
} from '../lib/tasks';
import {
	canMoveTaskBetweenStages,
	isWorkflowTeamSemesterMentor,
} from '../lib/task-permissions';
import { useWorkflowTaskPermissions } from '../lib/use-workflow-task-permissions';

import { WorkflowTeamTasksRoleGuide } from './workflow-team-tasks-role-guide';
import { WorkflowTaskColumn } from './workflow-task-column';
import { WorkflowTaskDetail } from './workflow-task-detail';
import { WorkflowTaskForm } from './workflow-task-form';

import styles from '../styles/tasks.module.scss';

const emptyForm = (stageId: TTaskStageId): ITaskFormValues => ({
	title: '',
	description: '',
	stageId,
	status: 'planned',
	activitySphereIds: [],
	assigneeIds: [],
	startAt: '',
	dueAt: '',
});

const outOfSetStage = {
	id: -1,
	title: 'Вне набора этапов',
	shortTitle: 'Вне набора этапов',
	description:
		'Задачи, чей этап не входит в текущий набор. Они остаются на доске и не попадают в колонки этапов.',
};

export const WorkflowTasks: FC = () => {
	useWorkflowReference();
	const dispatch = useDispatch();
	const { showToast } = useToast();

	const remoteTasks = useSelector(selectWorkflowTasks);
	const remoteOutOfSetTasks = useSelector(selectWorkflowOutOfSetTasks);
	const stages = useSelector(selectWorkflowStages);
	const isLoadingTasks = useSelector(selectWorkflowTasksLoading);
	const tasksLoaded = useSelector(selectWorkflowTasksLoaded);
	const tasksError = useSelector(selectWorkflowTasksError);
	const isCreatingTask = useSelector((state) => state.workflow.isCreatingTask);
	const isUpdatingTask = useSelector(selectWorkflowIsUpdatingTask);
	const group = useSelector((state) => state.student.group);
	const user = useSelector((state) => state.user.user);
	const teamInfo = useSelector(selectWorkflowTeamInfo);
	const members = useMemo(
		() => pickWorkflowTaskMembers(teamInfo, group),
		[teamInfo, group]
	);
	const { canManageTasks: canCreateTasks } = useWorkflowTaskPermissions();
	const isMentorTasksView = isWorkflowTeamSemesterMentor(user?.id, teamInfo);

	const [tasks, setTasks] = useState<IWorkflowTask[]>([]);
	const [onlyMyTasks, setOnlyMyTasks] = useState(false);
	const [onlyOnReviewTasks, setOnlyOnReviewTasks] = useState(false);
	const [isTeamTasksInfoOpen, setIsTeamTasksInfoOpen] = useState(false);

	useEffect(() => {
		dispatch(getWorkflowTasksAction());
	}, [dispatch]);

	useEffect(() => {
		if (isMentorTasksView) {
			setOnlyMyTasks(false);
		} else {
			setOnlyOnReviewTasks(false);
		}
	}, [isMentorTasksView]);

	useEffect(() => {
		setTasks([...remoteTasks, ...remoteOutOfSetTasks]);
	}, [remoteTasks, remoteOutOfSetTasks]);
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [createStageId, setCreateStageId] = useState<TTaskStageId | null>(null);
	const [dragId, setDragId] = useState<number | null>(null);
	const [overStageId, setOverStageId] = useState<TTaskStageId | null>(null);

	const selectedTask = tasks.find((task) => task.id === selectedId) || null;
	const displayTasks = useMemo(() => {
		if (isMentorTasksView && onlyOnReviewTasks) {
			return tasks.filter((task) => task.status === 'on_review');
		}

		if (!onlyMyTasks || !user?.id) {
			return tasks;
		}

		return tasks.filter((task) => task.assigneeIds.includes(user.id));
	}, [isMentorTasksView, onlyOnReviewTasks, onlyMyTasks, tasks, user?.id]);
	const boardStats = useMemo(() => getTaskBoardStats(tasks), [tasks]);
	const overall = useMemo(() => getOverallTaskProgress(tasks), [tasks]);
	const teamOnReviewCount = boardStats.onReview;
	const myProgress = useMemo(
		() => (user?.id ? getMemberProgress(tasks, user.id) : { total: 0, done: 0, percent: 0 }),
		[tasks, user?.id]
	);
	const canDragTask = useMemo(
		() => (task: IWorkflowTask) => canMoveTaskBetweenStages(task, group, user),
		[group, user]
	);
	const draggedTask = useMemo(
		() => (dragId !== null ? tasks.find((task) => task.id === dragId) : null),
		[dragId, tasks]
	);
	const canAcceptDrop = Boolean(draggedTask && canDragTask(draggedTask));

	const handleCreate = async (values: ITaskFormValues) => {
		const result = await dispatch(createWorkflowTaskAction(values));

		if (createWorkflowTaskAction.fulfilled.match(result)) {
			setCreateStageId(null);
			showToast({
				title: 'Задача создана',
				text: 'Карточка задачи добавлена на доску.',
				type: 'success',
			});
			return;
		}

		const createErrorText =
			typeof result.payload === 'string'
				? result.payload
				: 'Не удалось создать задачу';

		showToast({
			title: 'Не удалось создать задачу',
			text: createErrorText,
			type: 'error',
		});
	};

	const handleSave = async (values: {
		title: string;
		description: string;
		startAt: string;
		dueAt: string;
		assigneeIds: number[];
		activitySphereIds: TTaskActivitySphereId[];
		status: TTaskStatus;
	}) => {
		if (!selectedId || isUpdatingTask) {
			return;
		}

		const result = await dispatch(
			updateWorkflowTaskAction({ taskId: selectedId, values })
		);

		if (updateWorkflowTaskAction.fulfilled.match(result)) {
			setSelectedId(null);
			showToast({
				title: 'Задача сохранена',
				text: 'Изменения карточки задачи сохранены.',
				type: 'success',
			});
			return;
		}

		const saveErrorText =
			typeof result.payload === 'string'
				? result.payload
				: 'Не удалось сохранить задачу';

		showToast({
			title: 'Не удалось сохранить задачу',
			text: saveErrorText,
			type: 'error',
		});
	};

	const handleDrop = async (stageId: TTaskStageId) => {
		setOverStageId(null);

		if (dragId === null) {
			return;
		}

		const dragged = tasks.find((task) => task.id === dragId);

		if (!dragged || !canDragTask(dragged) || dragged.stageId === stageId) {
			setDragId(null);
			return;
		}

		const result = await dispatch(
			updateWorkflowTaskStageAction({ taskId: dragId, stageId })
		);

		if (updateWorkflowTaskStageAction.fulfilled.match(result)) {
			const stageTitle =
				stages.find((stage) => stage.id === stageId)?.title ??
				`этап ${stageId}`;

			showToast({
				title: 'Задача перенесена',
				text: `«${dragged.title}» перемещена на этап «${stageTitle}».`,
				type: 'success',
			});
		} else if (updateWorkflowTaskStageAction.rejected.match(result)) {
			const moveErrorText =
				typeof result.payload === 'string'
					? result.payload
					: 'Не удалось перенести задачу';

			showToast({
				title: 'Не удалось перенести задачу',
				text: moveErrorText,
				type: 'error',
			});
		}

		setDragId(null);
	};

	const stageIds = useMemo(() => new Set(stages.map((stage) => stage.id)), [stages]);
	const boardTasks = displayTasks.filter((task) => stageIds.has(task.stageId));
	const outsideTasks = displayTasks.filter((task) => !stageIds.has(task.stageId));

	const openTask = (task: IWorkflowTask) => {
		setSelectedId(task.id);

		if (!task.descriptionLoaded) {
			dispatch(getWorkflowTaskDetailAction(task.id));
		}
	};

	const isBoardInitialLoading = isLoadingTasks && !tasksLoaded;

	return (
		<div className={styles.page}>
			{tasksError && <Notice type='error' title='Задачи' text={tasksError} />}
			{isBoardInitialLoading ? (
				<div className={styles.pageLoader} role='status' aria-live='polite'>
					<Preloader />
				</div>
			) : (
				<>
			{tasksLoaded && stages.length === 0 && !tasksError && (
				<Notice
					type='info'
					title='Набор этапов не настроен'
					text='Для проекта команды не задан набор этапов. Существующие задачи показаны отдельно.'
				/>
			)}

			<div className={styles.tasksBody}>
			<div className={styles.summary}>
				<div className={styles.summary__intro}>
					<div className={styles.summary__heading}>
						<h2 className={styles.summary__title}>Задачи команды</h2>
						<button
							type='button'
							className={styles.summary__info}
							aria-label='Роли и порядок работы с задачами'
							onClick={() => setIsTeamTasksInfoOpen(true)}
						/>
					</div>
					<p className={styles.summary__subtitle}>
						{workflowTeamTasksSubtitle}
					</p>
				</div>

				<div className={styles.summary__metrics}>
					<div
						className={styles.summary__stats}
						aria-label='Статистика задач'>
						<div className={styles.summary__stat}>
							<span className={styles.summary__statValue}>
								{boardStats.total}
							</span>
							<span className={styles.summary__statLabel}>всего</span>
						</div>
						<div className={styles.summary__stat}>
							<span
								className={`${styles.summary__statValue} ${styles.summary__statValue_done}`}>
								{boardStats.done}
							</span>
							<span className={styles.summary__statLabel}>выполнено</span>
						</div>
						<div className={styles.summary__stat}>
							<span
								className={`${styles.summary__statValue} ${styles.summary__statValue_active}`}>
								{boardStats.inProgress}
							</span>
							<span className={styles.summary__statLabel}>в работе</span>
						</div>
						{isMentorTasksView && (
							<div className={styles.summary__stat}>
								<span
									className={`${styles.summary__statValue} ${styles.summary__statValue_review}`}>
									{boardStats.onReview}
								</span>
								<span className={styles.summary__statLabel}>на проверке</span>
							</div>
						)}
						<div className={styles.summary__stat}>
							<span
								className={`${styles.summary__statValue} ${styles.summary__statValue_planned}`}>
								{boardStats.planned}
							</span>
							<span className={styles.summary__statLabel}>
								запланировано
							</span>
						</div>
					</div>
					<div className={styles.summary__progress}>
						<ProgressBar
							value={overall.done}
							max={overall.total || 1}
							withInfo
							caption={`Прогресс команды: ${overall.done} из ${overall.total}`}
						/>
					</div>
				</div>

				<div className={styles.summary__aside}>
					{isMentorTasksView ? (
						<>
							<div className={styles.summary__mine}>
								<div>
									<p className={styles.summary__mineLabel}>Ожидают проверки</p>
									<p className={styles.summary__mineValue}>
										{teamOnReviewCount}
									</p>
								</div>
							</div>
							<div className={styles.summary__filter}>
								<Checkbox
									checked={onlyOnReviewTasks}
									onChange={setOnlyOnReviewTasks}
									label='Только задачи на проверке'
								/>
							</div>
						</>
					) : (
						<>
							<div className={styles.summary__mine}>
								<div>
									<p className={styles.summary__mineLabel}>Мои задачи</p>
									<p className={styles.summary__mineValue}>
										{myProgress.done}
										<span className={styles.summary__mineSep}> / </span>
										{myProgress.total}
									</p>
								</div>
								<span className={styles.summary__minePercent}>
									{myProgress.percent}%
								</span>
							</div>
							<div className={styles.summary__filter}>
								<Checkbox
									checked={onlyMyTasks}
									onChange={setOnlyMyTasks}
									label='Только мои задачи'
									disabled={!user?.id}
								/>
							</div>
						</>
					)}
				</div>
			</div>

			<div className={styles.taskBoard}>
				{stages.map((stage) => (
					<WorkflowTaskColumn
						key={stage.id}
						stage={stage}
						tasks={boardTasks}
						members={members}
						isOver={overStageId === stage.id}
						onOpenTask={openTask}
						onCreate={(stageId) => {
							setCreateStageId(stageId);
						}}
						onDragStart={setDragId}
						onDragOver={setOverStageId}
						allowCreate={canCreateTasks}
						canAcceptDrop={canAcceptDrop}
						canDragTask={canDragTask}
						onDrop={handleDrop}
						onDragLeave={() => setOverStageId(null)}
					/>
				))}
				{outsideTasks.length > 0 && (
					<WorkflowTaskColumn
						key='out-of-set'
						stage={outOfSetStage}
						tasks={[]}
						columnTasks={outsideTasks}
						allowCreate={false}
						members={members}
						isOver={false}
						onOpenTask={openTask}
						onCreate={() => undefined}
						onDragStart={setDragId}
						onDragOver={() => undefined}
						onDrop={() => undefined}
						onDragLeave={() => undefined}
					/>
				)}
			</div>
			</div>
				</>
			)}

			<Modal
				isOpen={isTeamTasksInfoOpen}
				onClose={() => setIsTeamTasksInfoOpen(false)}
				title='Работа с задачами'
				description='Кто и что делает в разделе задач'>
				<WorkflowTeamTasksRoleGuide />
			</Modal>

			<Modal
				isOpen={Boolean(createStageId)}
				onClose={() => {
					if (!isCreatingTask) {
						setCreateStageId(null);
					}
				}}
				title='Новая задача'
				description='Создавать задачи могут капитан команды и закреплённый наставник.'
				modalWidth='large'>
				{createStageId && (
					<WorkflowTaskForm
						initial={emptyForm(createStageId)}
						members={members}
						submitText='Создать задачу'
						isSubmitting={isCreatingTask}
						onSubmit={handleCreate}
						onCancel={() => {
							if (!isCreatingTask) {
								setCreateStageId(null);
							}
						}}
					/>
				)}
			</Modal>

			<Modal
				isOpen={Boolean(selectedTask)}
				onClose={() => {
					if (!isUpdatingTask) {
						setSelectedId(null);
					}
				}}
				title={selectedTask?.title}
				modalWidth='large'>
				{selectedTask && (
					<WorkflowTaskDetail
						task={selectedTask}
						members={members}
						isSaving={isUpdatingTask}
						onSave={handleSave}
					/>
				)}
			</Modal>
		</div>
	);
};
