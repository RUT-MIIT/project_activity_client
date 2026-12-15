import type { ChangeEvent, FC, FormEvent } from 'react';
import type {
	ITaskMember,
	ITaskSubtask,
	IWorkflowTask,
	TTaskActivitySphereId,
	TTaskStatus,
} from '../types/tasks';

import { useEffect, useMemo, useRef, useState } from 'react';

import { useDispatch, useSelector } from '../../../store/store';
import {
	createWorkflowTaskArtifactFileAction,
	createWorkflowTaskArtifactLinkAction,
	createWorkflowTaskCommentAction,
	createWorkflowTaskSubtaskAction,
	deleteWorkflowTaskCommentAction,
	deleteWorkflowTaskSubtaskAction,
	downloadWorkflowTaskArtifactAction,
	getWorkflowTaskArtifactsAction,
	getWorkflowTaskCommentsAction,
	getWorkflowTaskHistoryAction,
	loadMoreWorkflowTaskHistoryAction,
	getWorkflowTaskSubtasksAction,
	toggleWorkflowTaskSubtaskAction,
	updateWorkflowTaskCommentAction,
	updateWorkflowTaskSubtaskAction,
} from '../../../store/workflow/actions';
import {
	selectWorkflowActivitySphereDescription,
	selectWorkflowActivitySphereOptions,
	selectWorkflowActivitySphereTitle,
	selectWorkflowTaskCommentSaving,
	selectWorkflowTaskCommentsLoading,
	selectWorkflowTaskHistoryLoadingMore,
	selectWorkflowTaskHistoryNextUrl,
	selectWorkflowTaskStatusOptions,
	selectWorkflowTeamInfo,
} from '../../../store/workflow/selectors';

import { Badge } from '../../../shared/components/Badge/ui/badge';
import { Button } from '../../../shared/components/Button/ui/button';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';
import { Checkbox } from '../../../shared/components/Checkbox/ui/checkbox';
import {
	FormField,
	FormInput,
	FormTextarea,
} from '../../../shared/components/Form/components';
import { MultiSelect } from '../../../shared/components/Select/ui/multi-select';
import { Select } from '../../../shared/components/Select/ui/select';
import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { Tabs } from '../../../shared/components/Tabs/ui/tabs';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';

import linkIcon from '../../../shared/images/icons/link.png';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import { getMemberRoleName } from '../lib/helpers';
import { filterTaskStatusOptionsForEdit } from '../lib/task-permissions';
import { SUBTASK_TEXT_LIMIT } from '../lib/task-subtasks';
import { useWorkflowTaskPermissions } from '../lib/use-workflow-task-permissions';
import {
	hasWorkflowTaskFieldErrors,
	validateWorkflowTaskFields,
	type IWorkflowTaskFieldErrors,
} from '../lib/task-form-validation';
import {
	isArtifactFileFormValid,
	isArtifactLinkFormValid,
	toFormFieldError,
	validateArtifactFileSelection,
	validateArtifactTitle,
	validateArtifactUrl,
} from '../lib/artifact-form-validation';
import { getArtifactFileExtensionLabel } from '../lib/task-artifacts';
import { getMemberNameParts, workflowTaskFieldHints } from '../lib/tasks';
import {
	getWorkflowTeamMentorIds,
	mapWorkflowTeamInfoToTaskMembers,
} from '../lib/team-info';
import { resolveActorMemberRole } from '../lib/team-members';

const emptyArtifactFieldErrors = {
	linkTitle: '',
	linkUrl: '',
	fileTitle: '',
	file: '',
};

import styles from '../styles/tasks.module.scss';

interface IWorkflowTaskDetailProps {
	task: IWorkflowTask;
	members: ITaskMember[];
	isSaving?: boolean;
	onSave: (values: {
		title: string;
		description: string;
		startAt: string;
		dueAt: string;
		assigneeIds: number[];
		activitySphereIds: TTaskActivitySphereId[];
		status: TTaskStatus;
	}) => void;
}

const DetailTabLoader: FC<{
	caption?: string;
	compact?: boolean;
	overlay?: boolean;
}> = ({
	caption = 'Загрузка…',
	compact = false,
	overlay = false,
}) => (
	<div
		className={`${styles.detail__tabLoader} ${
			compact ? styles.detail__tabLoader_compact : ''
		} ${overlay ? styles.detail__tabLoader_overlay : ''}`}
		role='status'
		aria-live='polite'>
		<span className={styles.detail__tabLoaderSpinner} aria-hidden />
		<p className={styles.detail__tabLoaderText}>{caption}</p>
	</div>
);

const WorkflowActivitySphereRow: FC<{
	sphereId: TTaskActivitySphereId;
}> = ({ sphereId }) => {
	const title = useSelector((state) =>
		selectWorkflowActivitySphereTitle(state, sphereId)
	);
	const description = useSelector((state) =>
		selectWorkflowActivitySphereDescription(state, sphereId)
	);

	return (
		<li
			className={`${styles.detail__person} ${styles.detail__person_sphere}`}
			key={sphereId}>
			<TaskActivitySphereIcon sphereId={sphereId} />
			<div>
				<p className={styles.detail__name}>{title}</p>
				<p className={styles.detail__role}>{description}</p>
			</div>
		</li>
	);
};

const getThunkErrorText = (payload: unknown, fallback: string) =>
	typeof payload === 'string' ? payload : fallback;

export const WorkflowTaskDetail: FC<IWorkflowTaskDetailProps> = ({
	task,
	members,
	isSaving = false,
	onSave,
}) => {
	const dispatch = useDispatch();
	const { showToast } = useToast();
	const group = useSelector((state) => state.student.group);
	const teamInfo = useSelector(selectWorkflowTeamInfo);
	const isLoadingComments = useSelector(selectWorkflowTaskCommentsLoading);
	const isSavingComment = useSelector(selectWorkflowTaskCommentSaving);
	const isLoadingArtifacts = useSelector(
		(state) => state.workflow.isLoadingTaskArtifacts
	);
	const isSavingArtifact = useSelector(
		(state) => state.workflow.isSavingTaskArtifact
	);
	const isLoadingSubtasks = useSelector(
		(state) => state.workflow.isLoadingTaskSubtasks
	);
	const isCreatingSubtask = useSelector(
		(state) => state.workflow.isCreatingTaskSubtask
	);
	const isSavingSubtask = useSelector(
		(state) => state.workflow.isSavingTaskSubtask
	);
	const isLoadingHistory = useSelector(
		(state) => state.workflow.isLoadingTaskHistory
	);
	const historyNextUrl = useSelector(selectWorkflowTaskHistoryNextUrl);
	const isLoadingMoreHistory = useSelector(selectWorkflowTaskHistoryLoadingMore);
	const teamMembers = useMemo(
		() => mapWorkflowTeamInfoToTaskMembers(teamInfo),
		[teamInfo]
	);
	const avatarMembers = teamMembers.length > 0 ? teamMembers : members;
	const teamMentorIds = useMemo(
		() => getWorkflowTeamMentorIds(teamInfo),
		[teamInfo]
	);

	const [tab, setTab] = useState('description');
	const [title, setTitle] = useState(task.title);
	const [description, setDescription] = useState(task.description);
	const [startAt, setStartAt] = useState(task.startAt || '');
	const [dueAt, setDueAt] = useState(task.dueAt || '');
	const [assigneeIds, setAssigneeIds] = useState(task.assigneeIds);
	const [activitySphereIds, setActivitySphereIds] = useState(
		task.activitySphereIds
	);
	const [status, setStatus] = useState(task.status);
	const [comment, setComment] = useState('');
	const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
	const [editingCommentText, setEditingCommentText] = useState('');
	const [linkLabel, setLinkLabel] = useState('');
	const [linkUrl, setLinkUrl] = useState('');
	const [fileTitle, setFileTitle] = useState('');
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [artifactKind, setArtifactKind] = useState<'link' | 'file'>('link');
	const [artifactFieldErrors, setArtifactFieldErrors] = useState(
		emptyArtifactFieldErrors
	);
	const [subtaskTitle, setSubtaskTitle] = useState('');
	const [editingSubtaskId, setEditingSubtaskId] = useState<number | null>(null);
	const [editingSubtaskText, setEditingSubtaskText] = useState('');
	const [togglingSubtaskId, setTogglingSubtaskId] = useState<number | null>(
		null
	);
	const [saveFieldErrors, setSaveFieldErrors] =
		useState<IWorkflowTaskFieldErrors>({
			title: '',
			description: '',
			sphere: '',
			dueAt: '',
			assignee: '',
		});
	const fileInputRef = useRef<HTMLInputElement>(null);
	const fetchedDetailTabsRef = useRef(new Set<string>());
	const taskActivitySphereOptions = useSelector(
		selectWorkflowActivitySphereOptions
	);
	const taskStatusOptions = useSelector(selectWorkflowTaskStatusOptions);
	const {
		canManageTasks,
		managerRole,
		canCreateSubtasks,
		canManageSubtaskStructure,
		canToggleSubtaskCompleted,
		userId,
	} = useWorkflowTaskPermissions(task);
	const editStatusOptions = useMemo(
		() =>
			filterTaskStatusOptionsForEdit(
				taskStatusOptions,
				managerRole,
				status,
				task.isRequired
			),
		[taskStatusOptions, managerRole, status, task.isRequired]
	);
	const memberOptions = members.map((member) => ({
		id: member.id,
		name: member.fullName,
	}));
	const assignees = members.filter((member) => assigneeIds.includes(member.id));
	const artifactsCount =
		task.artifactsCount ?? task.files.length + task.links.length;
	const subtasksTotal = task.subtasksCount ?? task.subtasks.length;
	const doneSubtasks =
		task.completedSubtasksCount ??
		task.subtasks.filter((item) => item.isDone).length;
	const artifactItems = useMemo(
		() =>
			[
				...task.files.map((file) => ({
					kind: 'file' as const,
					id: file.id,
					file,
				})),
				...task.links.map((link) => ({
					kind: 'link' as const,
					id: link.id,
					link,
				})),
			].sort((left, right) => right.id - left.id),
		[task.files, task.links]
	);

	useEffect(() => {
		fetchedDetailTabsRef.current = new Set();
		setTab('description');
		setComment('');
		setEditingCommentId(null);
		setEditingCommentText('');
		setLinkLabel('');
		setLinkUrl('');
		setFileTitle('');
		setSelectedFile(null);
		setSubtaskTitle('');
		setEditingSubtaskId(null);
		setEditingSubtaskText('');
		setTogglingSubtaskId(null);
		setSaveFieldErrors({
			title: '',
			description: '',
			sphere: '',
			dueAt: '',
			assignee: '',
		});
	}, [task.id]);

	useEffect(() => {
		setTitle(task.title);
		setDescription(task.description);
		setStartAt(task.startAt || '');
		setDueAt(task.dueAt || '');
		setAssigneeIds(task.assigneeIds);
		setActivitySphereIds(task.activitySphereIds);
		setStatus(task.status);
	}, [
		task.id,
		task.title,
		task.description,
		task.startAt,
		task.dueAt,
		task.assigneeIds,
		task.activitySphereIds,
		task.status,
	]);

	useEffect(() => {
		const tabKey = `${task.id}:${tab}`;

		if (fetchedDetailTabsRef.current.has(tabKey)) {
			return;
		}

		if (tab === 'artifacts') {
			void (async () => {
				const result = await dispatch(getWorkflowTaskArtifactsAction(task.id));

				if (getWorkflowTaskArtifactsAction.rejected.match(result)) {
					showToast({
						title: 'Не удалось загрузить артефакты',
						text: getThunkErrorText(
							result.payload,
							'Не удалось загрузить артефакты'
						),
						type: 'error',
					});
					return;
				}

				if (getWorkflowTaskArtifactsAction.fulfilled.match(result)) {
					fetchedDetailTabsRef.current.add(tabKey);
				}
			})();
		}

		if (tab === 'comments') {
			void (async () => {
				const result = await dispatch(
					getWorkflowTaskCommentsAction(task.id)
				);

				if (getWorkflowTaskCommentsAction.rejected.match(result)) {
					showToast({
						title: 'Не удалось загрузить комментарии',
						text: getThunkErrorText(
							result.payload,
							'Не удалось загрузить комментарии'
						),
						type: 'error',
					});
					return;
				}

				if (getWorkflowTaskCommentsAction.fulfilled.match(result)) {
					fetchedDetailTabsRef.current.add(tabKey);
				}
			})();
		}

		if (tab === 'subtasks') {
			void (async () => {
				const result = await dispatch(getWorkflowTaskSubtasksAction(task.id));

				if (getWorkflowTaskSubtasksAction.rejected.match(result)) {
					showToast({
						title: 'Не удалось загрузить подзадачи',
						text: getThunkErrorText(
							result.payload,
							'Не удалось загрузить подзадачи'
						),
						type: 'error',
					});
					return;
				}

				if (getWorkflowTaskSubtasksAction.fulfilled.match(result)) {
					fetchedDetailTabsRef.current.add(tabKey);
				}
			})();
		}

		if (tab === 'history') {
			void (async () => {
				const result = await dispatch(getWorkflowTaskHistoryAction(task.id));

				if (getWorkflowTaskHistoryAction.rejected.match(result)) {
					showToast({
						title: 'Не удалось загрузить активность',
						text: getThunkErrorText(
							result.payload,
							'Не удалось загрузить активность'
						),
						type: 'error',
					});
					return;
				}

				if (getWorkflowTaskHistoryAction.fulfilled.match(result)) {
					fetchedDetailTabsRef.current.add(tabKey);
				}
			})();
		}
	}, [dispatch, showToast, tab, task.id]);

	const handleComment = async (event: FormEvent) => {
		event.preventDefault();

		const trimmed = comment.trim();

		if (!trimmed || trimmed.length > 2000 || isSavingComment) {
			return;
		}

		const result = await dispatch(
			createWorkflowTaskCommentAction({ taskId: task.id, text: trimmed })
		);

		if (createWorkflowTaskCommentAction.fulfilled.match(result)) {
			setComment('');
			showToast({
				title: 'Комментарий добавлен',
				text: 'Комментарий опубликован.',
				type: 'success',
			});
		} else if (createWorkflowTaskCommentAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось добавить комментарий',
				text: getThunkErrorText(
					result.payload,
					'Не удалось добавить комментарий'
				),
				type: 'error',
			});
		}
	};

	const handleStartEditComment = (commentId: number, text: string) => {
		setEditingCommentId(commentId);
		setEditingCommentText(text);
	};

	const handleCancelEditComment = () => {
		setEditingCommentId(null);
		setEditingCommentText('');
	};

	const handleSaveEditComment = async () => {
		const trimmed = editingCommentText.trim();

		if (
			!editingCommentId ||
			!trimmed ||
			trimmed.length > 2000 ||
			isSavingComment
		) {
			return;
		}

		const result = await dispatch(
			updateWorkflowTaskCommentAction({
				taskId: task.id,
				commentId: editingCommentId,
				text: trimmed,
			})
		);

		if (updateWorkflowTaskCommentAction.fulfilled.match(result)) {
			handleCancelEditComment();
			showToast({
				title: 'Комментарий сохранён',
				text: 'Изменения опубликованы.',
				type: 'success',
			});
		} else if (updateWorkflowTaskCommentAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось сохранить комментарий',
				text: getThunkErrorText(
					result.payload,
					'Не удалось сохранить комментарий'
				),
				type: 'error',
			});
		}
	};

	const handleDeleteComment = async (commentId: number) => {
		if (isSavingComment) {
			return;
		}

		const result = await dispatch(
			deleteWorkflowTaskCommentAction({ taskId: task.id, commentId })
		);

		if (deleteWorkflowTaskCommentAction.fulfilled.match(result)) {
			if (editingCommentId === commentId) {
				handleCancelEditComment();
			}

			showToast({
				title: 'Комментарий удалён',
				text: 'Комментарий удалён из задачи.',
				type: 'success',
			});
		} else if (deleteWorkflowTaskCommentAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось удалить комментарий',
				text: getThunkErrorText(
					result.payload,
					'Не удалось удалить комментарий'
				),
				type: 'error',
			});
		}
	};

	const handleAddLink = async (event: FormEvent) => {
		event.preventDefault();

		if (isSavingArtifact) {
			return;
		}

		const linkTitleError = validateArtifactTitle(linkLabel);
		const linkUrlError = validateArtifactUrl(linkUrl);

		setArtifactFieldErrors((prev) => ({
			...prev,
			linkTitle: linkTitleError,
			linkUrl: linkUrlError,
		}));

		if (!isArtifactLinkFormValid(linkLabel, linkUrl)) {
			return;
		}

		const result = await dispatch(
			createWorkflowTaskArtifactLinkAction({
				taskId: task.id,
				title: linkLabel,
				url: linkUrl,
			})
		);

		if (createWorkflowTaskArtifactLinkAction.fulfilled.match(result)) {
			setLinkLabel('');
			setLinkUrl('');
			setArtifactFieldErrors(emptyArtifactFieldErrors);
			showToast({
				title: 'Артефакт добавлен',
				text: 'Ссылка прикреплена к задаче.',
				type: 'success',
			});
		} else if (createWorkflowTaskArtifactLinkAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось добавить ссылку',
				text: getThunkErrorText(
					result.payload,
					'Не удалось добавить ссылку'
				),
				type: 'error',
			});
		}
	};

	const handleSaveTask = () => {
		const fieldErrors = validateWorkflowTaskFields({
			title,
			description,
			dueAt: dueAt || '',
			startAt,
			activitySphereIds,
			assigneeIds,
			status,
			skipContentFields: task.isRequired,
		});

		setSaveFieldErrors(fieldErrors);

		if (hasWorkflowTaskFieldErrors(fieldErrors) || isSaving) {
			return;
		}

		onSave({
			title: title.trim(),
			description: description.trim(),
			startAt,
			dueAt,
			assigneeIds,
			activitySphereIds,
			status,
		});
	};

	const handleAddSubtask = async (event: FormEvent) => {
		event.preventDefault();

		if (!canCreateSubtasks || !subtaskTitle.trim() || isCreatingSubtask) {
			return;
		}

		const result = await dispatch(
			createWorkflowTaskSubtaskAction({
				taskId: task.id,
				text: subtaskTitle.trim(),
			})
		);

		if (createWorkflowTaskSubtaskAction.fulfilled.match(result)) {
			setSubtaskTitle('');
			showToast({
				title: 'Подзадача добавлена',
				text: 'Подзадача создана.',
				type: 'success',
			});
		} else if (createWorkflowTaskSubtaskAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось добавить подзадачу',
				text: getThunkErrorText(
					result.payload,
					'Не удалось добавить подзадачу'
				),
				type: 'error',
			});
		}
	};

	const handleToggleSubtask = async (
		subtask: ITaskSubtask,
		isDone: boolean
	) => {
		if (togglingSubtaskId != null || !canToggleSubtaskCompleted(subtask)) {
			return;
		}

		setTogglingSubtaskId(subtask.id);

		const result = await dispatch(
			toggleWorkflowTaskSubtaskAction({
				taskId: task.id,
				subtaskId: subtask.id,
				isCompleted: !isDone,
			})
		);

		setTogglingSubtaskId(null);

		if (toggleWorkflowTaskSubtaskAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось обновить подзадачу',
				text: getThunkErrorText(
					result.payload,
					'Не удалось обновить подзадачу'
				),
				type: 'error',
			});
		}
	};

	const handleStartEditSubtask = (subtaskId: number, text: string) => {
		if (!canManageSubtaskStructure) {
			return;
		}

		setEditingSubtaskId(subtaskId);
		setEditingSubtaskText(text);
	};

	const handleCancelEditSubtask = () => {
		setEditingSubtaskId(null);
		setEditingSubtaskText('');
	};

	const handleSaveEditSubtask = async () => {
		const trimmed = editingSubtaskText.trim();

		if (
			!canManageSubtaskStructure ||
			!editingSubtaskId ||
			!trimmed ||
			trimmed.length > SUBTASK_TEXT_LIMIT ||
			isSavingSubtask
		) {
			return;
		}

		const result = await dispatch(
			updateWorkflowTaskSubtaskAction({
				taskId: task.id,
				subtaskId: editingSubtaskId,
				text: trimmed,
			})
		);

		if (updateWorkflowTaskSubtaskAction.fulfilled.match(result)) {
			handleCancelEditSubtask();
			showToast({
				title: 'Подзадача сохранена',
				text: 'Изменения применены.',
				type: 'success',
			});
		} else if (updateWorkflowTaskSubtaskAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось сохранить подзадачу',
				text: getThunkErrorText(
					result.payload,
					'Не удалось сохранить подзадачу'
				),
				type: 'error',
			});
		}
	};

	const handleDeleteSubtask = async (subtaskId: number) => {
		if (!canManageSubtaskStructure || isSavingSubtask) {
			return;
		}

		const result = await dispatch(
			deleteWorkflowTaskSubtaskAction({ taskId: task.id, subtaskId })
		);

		if (deleteWorkflowTaskSubtaskAction.fulfilled.match(result)) {
			if (editingSubtaskId === subtaskId) {
				handleCancelEditSubtask();
			}

			showToast({
				title: 'Подзадача удалена',
				text: 'Подзадача удалена из карточки.',
				type: 'success',
			});
		} else if (deleteWorkflowTaskSubtaskAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось удалить подзадачу',
				text: getThunkErrorText(
					result.payload,
					'Не удалось удалить подзадачу'
				),
				type: 'error',
			});
		}
	};

	const handlePickFile = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0] ?? null;

		setSelectedFile(file);

		const nextFileTitle = !fileTitle.trim() && file
			? file.name.replace(/\.[^.]+$/, '')
			: fileTitle;

		if (nextFileTitle !== fileTitle) {
			setFileTitle(nextFileTitle);
		}

		setArtifactFieldErrors((prev) => ({
			...prev,
			file: validateArtifactFileSelection(file),
			fileTitle: validateArtifactTitle(nextFileTitle),
		}));
	};

	const handleAddFileArtifact = async (event: FormEvent) => {
		event.preventDefault();

		if (isSavingArtifact) {
			return;
		}

		const fileTitleError = validateArtifactTitle(fileTitle);
		const fileError = validateArtifactFileSelection(selectedFile);

		setArtifactFieldErrors((prev) => ({
			...prev,
			fileTitle: fileTitleError,
			file: fileError,
		}));

		if (!selectedFile || !isArtifactFileFormValid(fileTitle, selectedFile)) {
			return;
		}

		const result = await dispatch(
			createWorkflowTaskArtifactFileAction({
				taskId: task.id,
				title: fileTitle,
				file: selectedFile,
			})
		);

		if (createWorkflowTaskArtifactFileAction.fulfilled.match(result)) {
			setFileTitle('');
			setSelectedFile(null);
			setArtifactFieldErrors(emptyArtifactFieldErrors);

			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}

			showToast({
				title: 'Артефакт добавлен',
				text: 'Файл прикреплён к задаче.',
				type: 'success',
			});
		} else if (createWorkflowTaskArtifactFileAction.rejected.match(result)) {
			showToast({
				title: 'Не удалось загрузить файл',
				text: getThunkErrorText(
					result.payload,
					'Не удалось загрузить файл'
				),
				type: 'error',
			});
		}
	};

	const openLinkArtifact = (url?: string) => {
		if (!url) {
			return;
		}

		window.open(url, '_blank', 'noopener,noreferrer');
	};

	const handleDownloadFileArtifact = async (file: {
		id: number;
		name: string;
		originalName?: string;
	}) => {
		const result = await dispatch(
			downloadWorkflowTaskArtifactAction({
				taskId: task.id,
				artifactId: file.id,
				fileName: file.originalName || file.name,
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
				text: getThunkErrorText(
					result.payload,
					'Не удалось скачать файл'
				),
				type: 'error',
			});
		}
	};

	return (
		<div className={styles.detail}>
			<div className={styles.detail__badges}>
				<TaskStatusBadge status={status} />
				<Badge text={`Этап ${task.stageId}`} color='blue' />
			</div>

			<div className={styles.detail__tabs}>
				<Tabs
					activeTab={tab}
					onTabChange={setTab}
					tabs={[
						{ label: 'Описание', path: 'description' },
						{
							label: 'Подзадачи',
							path: 'subtasks',
							count:
								(task.subtasksCount ?? task.subtasks.length) || undefined,
						},
						{
							label: 'Артефакты',
							path: 'artifacts',
							count: artifactsCount || undefined,
						},
						{
							label: 'Комментарии',
							path: 'comments',
							count:
								(task.commentsCount ?? task.comments.length) || undefined,
						},
						{ label: 'Активность', path: 'history' },
					]}
				/>
			</div>

			{tab === 'description' && (
				<div className={styles.detail__tabViewport}>
				<>
					{!canManageTasks && (
						<Notice
							type='info'
							title='Просмотр задачи'
							text='Создавать и редактировать карточку, менять статус и переносить между этапами могут капитан и закреплённый наставник. Комментарии и артефакты может добавлять любой участник команды.'
						/>
					)}
					{canManageTasks && task.isRequired && (
						<Notice
							type='info'
							title='Обязательная задача'
							text='Название, описание, сроки и сферы заданы шаблоном. Капитан назначает исполнителей, команда выполняет обязательные подзадачи, затем капитан переводит задачу в статус «На проверке». Если специфика вашего проекта предполагает выполнение дополнительных задач или подзадач капитан может создать их самостоятельно на доске.'
						/>
					)}
					{!task.isRequired && (
						<FormField
							title='Название*'
							withInfo
							infoText={workflowTaskFieldHints.title}
							fieldError={{
								text: saveFieldErrors.title,
								isShow: Boolean(saveFieldErrors.title),
							}}>
							{canManageTasks ? (
								<FormInput
									name='title'
									value={title}
									onChange={(event) => setTitle(event.target.value)}
								/>
							) : (
								<p className={styles.detail__text}>{title}</p>
							)}
						</FormField>
					)}
					{canManageTasks && !task.isRequired && (
						<FormField
							title='Описание*'
							withInfo
							infoText={workflowTaskFieldHints.description}
							fieldError={{
								text: saveFieldErrors.description,
								isShow: Boolean(saveFieldErrors.description),
							}}>
							<FormTextarea
								name='description'
								value={description}
								onChange={(event) => setDescription(event.target.value)}
							/>
						</FormField>
					)}
					{(task.isRequired || !canManageTasks) && (
						<FormField title='Описание'>
							<p className={styles.detail__description}>
								{description || '—'}
							</p>
						</FormField>
					)}
					<FormField
						title='Исполнители'
						withInfo
						infoText={workflowTaskFieldHints.assignees}
						fieldError={{
							text: saveFieldErrors.assignee,
							isShow: Boolean(saveFieldErrors.assignee),
						}}>
						<div className={styles.detail__assignees}>
							{canManageTasks && (
								<MultiSelect
									options={memberOptions}
									selectedOptions={memberOptions.filter((member) =>
										assigneeIds.includes(member.id)
									)}
									onChange={(selected) =>
										setAssigneeIds(selected.map((item) => item.id))
									}
									placeholder='Назначьте участников'
								/>
							)}
							{assignees.length > 0 ? (
								<ul className={styles.detail__people}>
									{assignees.map((member) => {
										const { firstName, lastName } = getMemberNameParts(
											member.fullName
										);

										return (
											<li className={styles.detail__person} key={member.id}>
												<TeamAvatar
													firstName={firstName}
													lastName={lastName}
													memberRole={member.role}
												/>
												<div>
													<p className={styles.detail__name}>
														{member.fullName}
													</p>
													<p className={styles.detail__role}>
														{getMemberRoleName(member.role)}
													</p>
												</div>
											</li>
										);
									})}
								</ul>
							) : (
								<p className={styles.detail__empty}>
									Исполнители не назначены
								</p>
							)}
						</div>
					</FormField>
					<FormField
						title='Статус'
						withInfo
						infoText={workflowTaskFieldHints.status}>
						{canManageTasks ? (
							<Select
								options={editStatusOptions}
								currentOption={
									editStatusOptions.find((option) => option.id === status) ||
									null
								}
								onChooseOption={(option) => {
									if (option) {
										setStatus(option.id);
									}
								}}
								withClear={false}
							/>
						) : (
							<TaskStatusBadge status={status} />
						)}
					</FormField>
					{canManageTasks && !task.isRequired ? (
						<FormField
							title='Сфера деятельности*'
							withInfo
							infoText={workflowTaskFieldHints.activitySpheres}
							fieldError={{
								text: saveFieldErrors.sphere,
								isShow: Boolean(saveFieldErrors.sphere),
							}}>
							<div className={styles.detail__spheresblock}>
								<MultiSelect
									options={taskActivitySphereOptions}
									selectedOptions={taskActivitySphereOptions.filter((sphere) =>
										activitySphereIds.includes(sphere.id)
									)}
									onChange={(selected) =>
										setActivitySphereIds(
											selected.map((item) => item.id)
										)
									}
									placeholder='Выберите сферы'
									listHeight='240'
								/>
								{activitySphereIds.length > 0 ? (
									<ul className={styles.detail__people}>
										{[...activitySphereIds]
											.sort((left, right) => left - right)
											.map((sphereId) => (
												<WorkflowActivitySphereRow
													key={sphereId}
													sphereId={sphereId}
												/>
											))}
									</ul>
								) : (
									<p className={styles.detail__empty}>
										Сферы не выбраны
									</p>
								)}
							</div>
						</FormField>
					) : (
						<FormField title='Сфера деятельности'>
							{activitySphereIds.length > 0 ? (
								<ul className={styles.detail__people}>
									{[...activitySphereIds]
										.sort((left, right) => left - right)
										.map((sphereId) => (
											<WorkflowActivitySphereRow
												key={sphereId}
												sphereId={sphereId}
											/>
										))}
								</ul>
							) : (
								<p className={styles.detail__empty}>Сферы не выбраны</p>
							)}
						</FormField>
					)}
					{canManageTasks && !task.isRequired && (
						<div className={styles.detail__daterow}>
							<FormField
								title='Дата начала'
								withInfo
								infoText={workflowTaskFieldHints.startAt}>
								<FormInput
									type='date'
									name='startAt'
									value={startAt}
									onChange={(event) => setStartAt(event.target.value)}
								/>
							</FormField>
							<FormField
								title='Дата завершения*'
								withInfo
								infoText={workflowTaskFieldHints.dueAt}
								fieldError={{
									text: saveFieldErrors.dueAt,
									isShow: Boolean(saveFieldErrors.dueAt),
								}}>
								<FormInput
									type='date'
									name='dueAt'
									value={dueAt || ''}
									onChange={(event) => setDueAt(event.target.value)}
								/>
							</FormField>
						</div>
					)}

					{canManageTasks && (
						<div className={styles.detail__actions}>
							<Button
								text={isSaving ? 'Сохранение…' : 'Сохранить'}
								color='blue'
								isBlock={isSaving}
								onClick={handleSaveTask}
							/>
						</div>
					)}
				</>
				</div>
			)}

			{tab === 'artifacts' && (
				<div className={styles.detail__tabViewport}>
					{isLoadingArtifacts && artifactItems.length === 0 && (
						<DetailTabLoader caption='Загружаем артефакты…' overlay />
					)}
					{(!isLoadingArtifacts || artifactItems.length > 0) && (
				<>
					<div className={styles.detail__panel}>
						<p className={styles.detail__label}>Список артефактов</p>
						{artifactItems.length > 0 ? (
							<div className={styles.detail__scrollArea}>
								<ul className={styles.files}>
									{artifactItems.map((item) => {
									if (item.kind === 'link') {
										return (
											<li
												className={styles.file}
												key={`link-${item.link.id}`}>
												<span
													className={`${styles.file__icon} ${styles.file__icon_link}`}>
													<img src={linkIcon} alt='' />
												</span>
												<div className={styles.file__main}>
													<p className={styles.file__name}>
														{item.link.label}
													</p>
													<p className={styles.file__meta}>{item.link.url}</p>
												</div>
												<Button
													text='Открыть'
													color='blue'
													onClick={() => openLinkArtifact(item.link.url)}
												/>
											</li>
										);
									}

									const extensionLabel = getArtifactFileExtensionLabel(item.file);

									return (
										<li className={styles.file} key={`file-${item.file.id}`}>
											<span className={styles.file__icon}>
												{extensionLabel}
											</span>
											<div className={styles.file__main}>
												<p className={styles.file__name}>{item.file.name}</p>
												<p className={styles.file__meta}>
													{item.file.size} · {item.file.uploadedAt} ·{' '}
													{item.file.author}
												</p>
											</div>
											<Button
												text='Скачать'
												color='blue'
												onClick={() =>
													void handleDownloadFileArtifact(item.file)
												}
											/>
										</li>
									);
									})}
								</ul>
							</div>
						) : (
							<p className={styles.detail__empty}>Артефакты не прикреплены</p>
						)}
					</div>

					<form
						className={styles.detail__attach}
						onSubmit={
							artifactKind === 'link' ? handleAddLink : handleAddFileArtifact
						}>
						<FormField
							title='Тип артефакта'
							withInfo
							infoText={workflowTaskFieldHints.artifactKind}>
							<div
								className={styles.detail__artifactKind}
								role='group'
								aria-label='Тип артефакта'>
								<Button
									type='button'
									text='Ссылка'
									width='auto'
									color={artifactKind === 'link' ? 'blue' : 'cancel'}
									onClick={() => {
										setArtifactKind('link');
										setArtifactFieldErrors(emptyArtifactFieldErrors);
									}}
								/>
								<Button
									type='button'
									text='Файл'
									width='auto'
									color={artifactKind === 'file' ? 'blue' : 'cancel'}
									onClick={() => {
										setArtifactKind('file');
										setArtifactFieldErrors(emptyArtifactFieldErrors);
									}}
								/>
							</div>
						</FormField>

						{artifactKind === 'link' ? (
							<>
								<FormField
									title='Название*'
									withInfo
									infoText={workflowTaskFieldHints.artifactTitle}
									fieldError={toFormFieldError(
										artifactFieldErrors.linkTitle
									)}>
									<FormInput
										name='linkLabel'
										placeholder='Например, бриф заказчика'
										value={linkLabel}
										onChange={(event) => {
											const nextValue = event.target.value;

											setLinkLabel(nextValue);
											setArtifactFieldErrors((prev) => ({
												...prev,
												linkTitle: validateArtifactTitle(nextValue),
											}));
										}}
									/>
								</FormField>
								<FormField
									title='Ссылка*'
									withInfo
									infoText={workflowTaskFieldHints.artifactUrl}
									fieldError={toFormFieldError(artifactFieldErrors.linkUrl)}>
									<FormInput
										name='linkUrl'
										placeholder='https://'
										value={linkUrl}
										onChange={(event) => {
											const nextValue = event.target.value;

											setLinkUrl(nextValue);
											setArtifactFieldErrors((prev) => ({
												...prev,
												linkUrl: validateArtifactUrl(nextValue),
											}));
										}}
									/>
								</FormField>
								<Button
									type='submit'
									text={isSavingArtifact ? 'Добавление…' : 'Добавить'}
									color='blue'
									isBlock={
										isSavingArtifact ||
										!isArtifactLinkFormValid(linkLabel, linkUrl)
									}
								/>
							</>
						) : (
							<>
								<FormField
									title='Название*'
									withInfo
									infoText={workflowTaskFieldHints.artifactTitle}
									fieldError={toFormFieldError(
										artifactFieldErrors.fileTitle
									)}>
									<FormInput
										name='fileTitle'
										placeholder='Например, описание проекта'
										value={fileTitle}
										onChange={(event) => {
											const nextValue = event.target.value;

											setFileTitle(nextValue);
											setArtifactFieldErrors((prev) => ({
												...prev,
												fileTitle: validateArtifactTitle(nextValue),
											}));
										}}
									/>
								</FormField>
								<FormField
									title='Файл*'
									withInfo
									infoText={workflowTaskFieldHints.artifactFile}
									fieldError={toFormFieldError(artifactFieldErrors.file)}>
									<label className={styles.detail__filepick}>
										<span
											className={
												selectedFile
													? styles.detail__filepicktext
													: styles.detail__filepickplaceholder
											}>
											{selectedFile
												? selectedFile.name
												: 'Выберите файл'}
										</span>
										<input
											ref={fileInputRef}
											className={styles.detail__fileinput}
											type='file'
											onChange={handlePickFile}
										/>
									</label>
								</FormField>
								<Button
									type='submit'
									text={isSavingArtifact ? 'Загрузка…' : 'Добавить'}
									color='blue'
									isBlock={
										isSavingArtifact ||
										!isArtifactFileFormValid(fileTitle, selectedFile)
									}
								/>
							</>
						)}
					</form>
				</>
					)}
				</div>
			)}

			{tab === 'comments' && (
				<div className={styles.detail__tabViewport}>
					{isLoadingComments && task.comments.length === 0 && (
						<DetailTabLoader caption='Загружаем комментарии…' overlay />
					)}
					{(!isLoadingComments || task.comments.length > 0) && (
				<div className={styles.detail__panel}>
					{task.comments.length > 0 ? (
						<div className={styles.detail__scrollArea}>
							<ul className={styles.comments}>
								{task.comments.map((item) => {
								const { firstName, lastName } = getMemberNameParts(item.author);
								const isEditing = editingCommentId === item.id;
								const authorRole =
									item.authorId != null
										? resolveActorMemberRole(
												item.authorId,
												group,
												avatarMembers,
												teamMentorIds
										  )
										: item.authorRole;

								return (
									<li className={styles.comment} key={item.id}>
										<TeamAvatar
											firstName={firstName}
											lastName={lastName}
											memberRole={authorRole}
										/>
										<div className={styles.comment__body}>
											<div className={styles.comment__head}>
												<div>
													<p className={styles.comment__author}>
														{item.author}
													</p>
													<p className={styles.comment__date}>
														{item.createdAt}
														{item.isEdited ? ' · изменён' : ''}
													</p>
												</div>
												{(item.canEdit || item.canDelete) && !isEditing && (
													<div className={styles.comment__actions}>
														{item.canEdit && (
															<Button
																text='Изменить'
																color='cancel'
																onClick={() =>
																	handleStartEditComment(item.id, item.text)
																}
															/>
														)}
														{item.canDelete && (
															<Button
																text='Удалить'
																color='cancel'
																onClick={() => handleDeleteComment(item.id)}
															/>
														)}
													</div>
												)}
											</div>
											{isEditing ? (
												<>
													<FormTextarea
														name={`comment-edit-${item.id}`}
														value={editingCommentText}
														onChange={(event) =>
															setEditingCommentText(event.target.value)
														}
													/>
													<p className={styles.detail__caption}>
														{editingCommentText.trim().length}/2000
													</p>
													<div className={styles.comment__actions}>
														<Button
															text='Сохранить'
															color='blue'
															isBlock={
																isSavingComment ||
																!editingCommentText.trim() ||
																editingCommentText.trim().length > 2000
															}
															onClick={handleSaveEditComment}
														/>
														<Button
															text='Отмена'
															color='cancel'
															isBlock={isSavingComment}
															onClick={handleCancelEditComment}
														/>
													</div>
												</>
											) : (
												<p className={styles.comment__text}>{item.text}</p>
											)}
										</div>
									</li>
								);
								})}
							</ul>
						</div>
					) : (
						<p className={styles.detail__empty}>Комментариев пока нет</p>
					)}
					<form className={styles.detail__commentform} onSubmit={handleComment}>
						<FormTextarea
							name='comment'
							value={comment}
							onChange={(event) => setComment(event.target.value)}
						/>
						<p className={styles.detail__caption}>
							{comment.trim().length}/2000
						</p>
						<Button
							type='submit'
							text={
								isSavingComment ? 'Отправка…' : 'Добавить комментарий'
							}
							color='blue'
							isBlock={
								isSavingComment ||
								!comment.trim() ||
								comment.trim().length > 2000
							}
						/>
					</form>
				</div>
					)}
				</div>
			)}

			{tab === 'history' && (
				<div className={styles.detail__tabViewport}>
					{isLoadingHistory && task.history.length === 0 && (
						<DetailTabLoader caption='Загружаем активность…' overlay />
					)}
					{(!isLoadingHistory || task.history.length > 0) && (
				<div className={styles.detail__panel}>
					{task.history.length > 0 ? (
						<>
							<div className={styles.detail__scrollArea}>
								<ol className={styles.timeline}>
									{task.history.map((item) => (
										<li className={styles.timeline__item} key={item.id}>
											<div className={styles.timeline__card}>
												<div className={styles.timeline__head}>
													<p className={styles.timeline__title}>
														{item.headline}
													</p>
													<time
														className={styles.timeline__date}
														dateTime={item.createdAt}>
														{item.createdAt}
													</time>
												</div>
												{item.actorName && (
													<p className={styles.timeline__actor}>
														{item.actorName}
													</p>
												)}
												{item.details.length > 0 && (
													<ul className={styles.timeline__changes}>
														{item.details.map((line, index) => (
															<li key={`${item.id}-${index}`}>
																{line}
															</li>
														))}
													</ul>
												)}
											</div>
										</li>
									))}
								</ol>
							</div>
							{historyNextUrl && (
								<div className={styles.detail__actions}>
									<Button
										text={
											isLoadingMoreHistory
												? 'Загрузка…'
												: 'Показать более ранние события'
										}
										color='cancel'
										isBlock={isLoadingMoreHistory}
										onClick={async () => {
											if (!historyNextUrl || isLoadingMoreHistory) {
												return;
											}

											const result = await dispatch(
												loadMoreWorkflowTaskHistoryAction({
													taskId: task.id,
													pageUrl: historyNextUrl,
												})
											);

											if (
												loadMoreWorkflowTaskHistoryAction.rejected.match(
													result
												)
											) {
												showToast({
													title: 'Не удалось загрузить активность',
													text: getThunkErrorText(
														result.payload,
														'Не удалось загрузить более ранние события'
													),
													type: 'error',
												});
											}
										}}
									/>
								</div>
							)}
						</>
					) : (
						<p className={styles.detail__empty}>Активность пока пуста</p>
					)}
				</div>
					)}
				</div>
			)}

			{tab === 'subtasks' && (
				<div className={styles.detail__tabViewport}>
					{isLoadingSubtasks && task.subtasks.length === 0 && (
						<DetailTabLoader caption='Загружаем подзадачи…' overlay />
					)}
					{(!isLoadingSubtasks || task.subtasks.length > 0) && (
				<div className={styles.detail__panel}>
					<Notice
						type='info'
						title='Отметка выполнения'
						text='Подзадачи как выполненные могут отмечать капитан команды и участники, назначенные исполнителями этой задачи.'
					/>
					{task.subtasks.length > 0 ? (
						<>
							<div className={styles.subtasksProgress}>
								<ProgressBar
									value={doneSubtasks}
									max={subtasksTotal || 1}
									withInfo
									caption={`Выполнено ${doneSubtasks} из ${subtasksTotal}`}
								/>
							</div>
							<ul className={styles.subtasks}>
								{task.subtasks.map((item) => {
									const isEditing = editingSubtaskId === item.id;
									const isToggling = togglingSubtaskId === item.id;

									return (
										<li
											className={`${styles.subtask} ${
												item.isDone ? styles.subtask_done : ''
											}`}
											key={item.id}>
											<div className={styles.subtask__check}>
												<Checkbox
													checked={item.isDone}
													disabled={
														!canToggleSubtaskCompleted(item) ||
														isToggling
													}
													onChange={() =>
														handleToggleSubtask(item, item.isDone)
													}
												/>
											</div>
											<div className={styles.subtask__body}>
												{isEditing ? (
													<>
														<FormInput
															name={`subtask-edit-${item.id}`}
															value={editingSubtaskText}
															onChange={(event) =>
																setEditingSubtaskText(event.target.value)
															}
														/>
														<p className={styles.detail__caption}>
															{editingSubtaskText.trim().length}/
															{SUBTASK_TEXT_LIMIT}
														</p>
														<div className={styles.subtask__actions}>
															<Button
																text='Сохранить'
																color='blue'
																isBlock={
																	isSavingSubtask ||
																	!editingSubtaskText.trim() ||
																	editingSubtaskText.trim().length >
																		SUBTASK_TEXT_LIMIT
																}
																onClick={handleSaveEditSubtask}
															/>
															<Button
																text='Отмена'
																color='cancel'
																isBlock={isSavingSubtask}
																onClick={handleCancelEditSubtask}
															/>
														</div>
													</>
												) : (
													<>
														<div className={styles.subtask__head}>
															<p
																className={`${styles.subtask__title} ${
																	item.isDone
																		? styles.subtask__title_done
																		: ''
																}`}>
																{item.title}
															</p>
															{canManageSubtaskStructure &&
																(item.canEdit || item.canDelete) && (
																	<div
																		className={
																			styles.subtask__actions
																		}>
																		{item.canEdit && (
																			<Button
																				text='Изменить'
																				color='cancel'
																				onClick={() =>
																					handleStartEditSubtask(
																						item.id,
																						item.title
																					)
																				}
																			/>
																		)}
																		{item.canDelete && (
																			<Button
																				text='Удалить'
																				color='cancel'
																				onClick={() =>
																					handleDeleteSubtask(
																						item.id
																					)
																				}
																			/>
																		)}
																	</div>
																)}
														</div>
														{task.isRequired ? (
															<Badge
																text='Обязательная подзадача'
																color='grey'
															/>
														) : (
															(item.authorName || item.createdAt) && (
																<p className={styles.subtask__meta}>
																	{item.authorName && (
																		<span>
																			Автор: {item.authorName}
																		</span>
																	)}
																	{item.authorName &&
																		item.createdAt && (
																			<span aria-hidden> · </span>
																		)}
																	{item.createdAt && (
																		<span>{item.createdAt}</span>
																	)}
																</p>
															)
														)}
													</>
												)}
											</div>
										</li>
									);
								})}
							</ul>
						</>
					) : (
						<p className={styles.detail__empty}>Подзадач пока нет</p>
					)}
					{canCreateSubtasks && (
					<form className={styles.detail__attach} onSubmit={handleAddSubtask}>
						<FormField title='Новая подзадача'>
							<FormInput
								name='subtaskTitle'
								placeholder='Что нужно сделать'
								value={subtaskTitle}
								onChange={(event) => setSubtaskTitle(event.target.value)}
							/>
						</FormField>
						<p className={styles.detail__caption}>
							{subtaskTitle.trim().length}/{SUBTASK_TEXT_LIMIT}
						</p>
						<Button
							type='submit'
							text={
								isCreatingSubtask
									? 'Добавление…'
									: 'Добавить подзадачу'
							}
							color='blue'
							isBlock={
								isCreatingSubtask ||
								!subtaskTitle.trim() ||
								subtaskTitle.trim().length > SUBTASK_TEXT_LIMIT
							}
						/>
					</form>
					)}
				</div>
					)}
				</div>
			)}
		</div>
	);
};
