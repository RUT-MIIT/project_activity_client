import type { ChangeEvent, FC, FormEvent } from 'react';
import type {
	ITaskMember,
	IWorkflowTask,
	TTaskActivitySphereId,
	TTaskStatus,
} from '../types/tasks';

import { useEffect, useMemo, useRef, useState } from 'react';

import { useSelector } from '../../../store/store';
import {
	selectWorkflowActivitySphereDescription,
	selectWorkflowActivitySphereOptions,
	selectWorkflowActivitySphereTitle,
	selectWorkflowTaskStatusOptions,
} from '../../../store/workflow/selectors';

import { Badge } from '../../../shared/components/Badge/ui/badge';
import { Button } from '../../../shared/components/Button/ui/button';
import { Checkbox } from '../../../shared/components/Checkbox/ui/checkbox';
import {
	FormField,
	FormInput,
	FormTextarea,
} from '../../../shared/components/Form/components';
import { MultiSelect } from '../../../shared/components/Select/ui/multi-select';
import { Select } from '../../../shared/components/Select/ui/select';
import { Tabs } from '../../../shared/components/Tabs/ui/tabs';
import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';

import linkIcon from '../../../shared/images/icons/link.png';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';
import { TaskStatusBadge } from './task-status-badge';

import { getMemberRoleName } from '../lib/helpers';
import { getMemberNameParts, workflowTaskFieldHints } from '../lib/tasks';

import styles from '../styles/tasks.module.scss';

interface IWorkflowTaskDetailProps {
	task: IWorkflowTask;
	members: ITaskMember[];
	onSave: (values: {
		description: string;
		startAt: string;
		dueAt: string;
		assigneeIds: number[];
		activitySphereIds: TTaskActivitySphereId[];
		status: TTaskStatus;
	}) => void;
	onAddComment: (text: string) => void;
	onAddLink: (label: string, url: string) => void;
	onAddFile: (name: string, size: string, url?: string) => void;
	onAddSubtask: (title: string, assigneeId: number | null) => void;
	onToggleSubtask: (subtaskId: number) => void;
	onAssignSubtask: (subtaskId: number, assigneeId: number | null) => void;
}

const artifactKindOptions: { id: 'link' | 'file'; name: string }[] = [
	{ id: 'link', name: 'Ссылка' },
	{ id: 'file', name: 'Файл' },
];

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

const formatFileSize = (bytes: number) => {
	if (bytes < 1024) {
		return `${bytes} Б`;
	}

	return `${Math.round(bytes / 1024)} КБ`;
};

export const WorkflowTaskDetail: FC<IWorkflowTaskDetailProps> = ({
	task,
	members,
	onSave,
	onAddComment,
	onAddLink,
	onAddFile,
	onAddSubtask,
	onToggleSubtask,
	onAssignSubtask,
}) => {
	const [tab, setTab] = useState('description');
	const [description, setDescription] = useState(task.description);
	const [startAt, setStartAt] = useState(task.startAt || '');
	const [dueAt, setDueAt] = useState(task.dueAt);
	const [assigneeIds, setAssigneeIds] = useState(task.assigneeIds);
	const [activitySphereIds, setActivitySphereIds] = useState(
		task.activitySphereIds
	);
	const [status, setStatus] = useState(task.status);
	const [comment, setComment] = useState('');
	const [linkLabel, setLinkLabel] = useState('');
	const [linkUrl, setLinkUrl] = useState('');
	const [fileTitle, setFileTitle] = useState('');
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [artifactKind, setArtifactKind] = useState<'link' | 'file'>('link');
	const [subtaskTitle, setSubtaskTitle] = useState('');
	const [subtaskAssigneeId, setSubtaskAssigneeId] = useState<number | null>(
		null
	);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const taskActivitySphereOptions = useSelector(
		selectWorkflowActivitySphereOptions
	);
	const taskStatusOptions = useSelector(selectWorkflowTaskStatusOptions);
	const memberOptions = members.map((member) => ({
		id: member.id,
		name: member.fullName,
	}));
	const assignees = members.filter((member) => assigneeIds.includes(member.id));
	const artifactsCount = task.files.length + task.links.length;
	const doneSubtasks = task.subtasks.filter((item) => item.isDone).length;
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
		setTab('description');
		setDescription(task.description);
		setStartAt(task.startAt || '');
		setDueAt(task.dueAt);
		setAssigneeIds(task.assigneeIds);
		setActivitySphereIds(task.activitySphereIds);
		setStatus(task.status);
		setComment('');
		setLinkLabel('');
		setLinkUrl('');
		setFileTitle('');
		setSelectedFile(null);
		setSubtaskTitle('');
		setSubtaskAssigneeId(null);
	}, [task]);

	const handleComment = (event: FormEvent) => {
		event.preventDefault();

		if (!comment.trim()) {
			return;
		}

		onAddComment(comment.trim());
		setComment('');
	};

	const handleAddLink = (event: FormEvent) => {
		event.preventDefault();

		if (!linkLabel.trim() || !linkUrl.trim()) {
			return;
		}

		onAddLink(linkLabel.trim(), linkUrl.trim());
		setLinkLabel('');
		setLinkUrl('');
	};

	const handleAddSubtask = (event: FormEvent) => {
		event.preventDefault();

		if (!subtaskTitle.trim()) {
			return;
		}

		onAddSubtask(subtaskTitle.trim(), subtaskAssigneeId);
		setSubtaskTitle('');
		setSubtaskAssigneeId(null);
	};

	const handlePickFile = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		}

		setSelectedFile(file);

		if (!fileTitle.trim()) {
			setFileTitle(file.name.replace(/\.[^.]+$/, ''));
		}
	};

	const handleAddFileArtifact = (event: FormEvent) => {
		event.preventDefault();

		if (!selectedFile || !fileTitle.trim()) {
			return;
		}

		const extension = selectedFile.name.includes('.')
			? `.${selectedFile.name.split('.').pop()}`
			: '';
		const name = fileTitle.trim().includes('.')
			? fileTitle.trim()
			: `${fileTitle.trim()}${extension}`;

		onAddFile(name, formatFileSize(selectedFile.size), URL.createObjectURL(selectedFile));
		setFileTitle('');
		setSelectedFile(null);

		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	const openArtifact = (url?: string) => {
		if (!url) {
			return;
		}

		window.open(url, '_blank', 'noopener,noreferrer');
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
							count: task.subtasks.length || undefined,
						},
						{
							label: 'Артефакты',
							path: 'artifacts',
							count: artifactsCount || undefined,
						},
						{
							label: 'Комментарии',
							path: 'comments',
							count: task.comments.length || undefined,
						},
						{ label: 'Активность', path: 'history' },
					]}
				/>
			</div>

			{tab === 'description' && (
				<>
					<FormField
						title='Описание'
						withInfo
						infoText={workflowTaskFieldHints.description}>
						<FormTextarea
							name='description'
							value={description}
							onChange={(event) => setDescription(event.target.value)}
						/>
					</FormField>
					<FormField
						title='Исполнители'
						withInfo
						infoText={workflowTaskFieldHints.assignees}>
						<div className={styles.detail__assignees}>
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
						</div>
					</FormField>
					<FormField
						title='Сфера деятельности'
						withInfo
						infoText={workflowTaskFieldHints.activitySpheres}>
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
					<FormField
						title='Статус'
						withInfo
						infoText={workflowTaskFieldHints.status}>
						<Select
							options={taskStatusOptions}
							currentOption={
								taskStatusOptions.find((option) => option.id === status) ||
								null
							}
							onChooseOption={(option) => {
								if (option) {
									setStatus(option.id);
								}
							}}
							withClear={false}
						/>
					</FormField>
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
							title='Дата завершения'
							withInfo
							infoText={workflowTaskFieldHints.dueAt}>
							<FormInput
								type='date'
								name='dueAt'
								value={dueAt}
								onChange={(event) => setDueAt(event.target.value)}
							/>
						</FormField>
					</div>

					<div className={styles.detail__actions}>
						<Button
							text='Сохранить'
							color='blue'
							onClick={() =>
								onSave({
									description,
									startAt,
									dueAt,
									assigneeIds,
									activitySphereIds,
									status,
								})
							}
						/>
					</div>
				</>
			)}

			{tab === 'artifacts' && (
				<>
					<div>
						<p className={styles.detail__label}>Список артефактов</p>
						{artifactItems.length > 0 ? (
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
													onClick={() => openArtifact(item.link.url)}
												/>
											</li>
										);
									}

									const extension =
										item.file.name.split('.').pop()?.toUpperCase() || 'FILE';

									return (
										<li className={styles.file} key={`file-${item.file.id}`}>
											<span className={styles.file__icon}>{extension}</span>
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
												onClick={() => openArtifact(item.file.url)}
											/>
										</li>
									);
								})}
							</ul>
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
							<Select
								options={artifactKindOptions}
								currentOption={
									artifactKindOptions.find(
										(option) => option.id === artifactKind
									) || artifactKindOptions[0]
								}
								onChooseOption={(option) => {
									if (option) {
										setArtifactKind(option.id);
									}
								}}
								withClear={false}
							/>
						</FormField>

						{artifactKind === 'link' ? (
							<>
								<FormField
									title='Название'
									withInfo
									infoText={workflowTaskFieldHints.artifactTitle}>
									<FormInput
										name='linkLabel'
										placeholder='Например, бриф заказчика'
										value={linkLabel}
										onChange={(event) => setLinkLabel(event.target.value)}
									/>
								</FormField>
								<FormField
									title='Ссылка'
									withInfo
									infoText={workflowTaskFieldHints.artifactUrl}>
									<FormInput
										name='linkUrl'
										placeholder='https://'
										value={linkUrl}
										onChange={(event) => setLinkUrl(event.target.value)}
									/>
								</FormField>
								<Button
									type='submit'
									text='Добавить'
									color='blue'
									isBlock={!linkLabel.trim() || !linkUrl.trim()}
								/>
							</>
						) : (
							<>
								<FormField
									title='Название'
									withInfo
									infoText={workflowTaskFieldHints.artifactTitle}>
									<FormInput
										name='fileTitle'
										placeholder='Например, описание проекта'
										value={fileTitle}
										onChange={(event) => setFileTitle(event.target.value)}
									/>
								</FormField>
								<FormField
									title='Файл'
									withInfo
									infoText={workflowTaskFieldHints.artifactFile}>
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
									text='Добавить'
									color='blue'
									isBlock={!fileTitle.trim() || !selectedFile}
								/>
							</>
						)}
					</form>
				</>
			)}

			{tab === 'comments' && (
				<div>
					{task.comments.length > 0 ? (
						<ul className={styles.comments}>
							{task.comments.map((item) => {
								const { firstName, lastName } = getMemberNameParts(item.author);

								return (
									<li className={styles.comment} key={item.id}>
										<TeamAvatar
											firstName={firstName}
											lastName={lastName}
											memberRole={item.authorRole}
										/>
										<div className={styles.comment__body}>
											<div className={styles.comment__head}>
												<p className={styles.comment__author}>{item.author}</p>
												<p className={styles.comment__date}>{item.createdAt}</p>
											</div>
											<p className={styles.comment__text}>{item.text}</p>
										</div>
									</li>
								);
							})}
						</ul>
					) : (
						<p className={styles.detail__empty}>Комментариев пока нет</p>
					)}
					<form className={styles.detail__commentform} onSubmit={handleComment}>
						<FormTextarea
							name='comment'
							value={comment}
							onChange={(event) => setComment(event.target.value)}
						/>
						<Button type='submit' text='Добавить комментарий' color='blue' />
					</form>
				</div>
			)}

			{tab === 'history' &&
				(task.history.length > 0 ? (
					<ol className={styles.timeline}>
						{task.history.map((item) => (
							<li className={styles.timeline__item} key={item.id}>
								<p className={styles.timeline__date}>{item.createdAt}</p>
								<p className={styles.timeline__text}>{item.text}</p>
							</li>
						))}
					</ol>
				) : (
					<p className={styles.detail__empty}>Активность пока пуста</p>
				))}

			{tab === 'subtasks' && (
				<div>
					{task.subtasks.length > 0 ? (
						<>
							<p className={styles.detail__caption}>
								Выполнено {doneSubtasks} из {task.subtasks.length}
							</p>
							<ul className={styles.subtasks}>
								{task.subtasks.map((item) => {
									const assignee = members.find(
										(member) => member.id === item.assigneeId
									);

									return (
										<li className={styles.subtask} key={item.id}>
											<div className={styles.subtask__check}>
												<Checkbox
													checked={item.isDone}
													onChange={() => onToggleSubtask(item.id)}
												/>
											</div>
											<p
												className={`${styles.subtask__title} ${
													item.isDone ? styles.subtask__title_done : ''
												}`}>
												{item.title}
											</p>
											<Select
												options={memberOptions}
												currentOption={
													assignee
														? { id: assignee.id, name: assignee.fullName }
														: null
												}
												onChooseOption={(option) =>
													onAssignSubtask(item.id, option?.id ?? null)
												}
												placeholder='Исполнитель'
												width='medium'
											/>
										</li>
									);
								})}
							</ul>
						</>
					) : (
						<p className={styles.detail__empty}>Подзадач пока нет</p>
					)}
					<form className={styles.detail__attach} onSubmit={handleAddSubtask}>
						<FormField title='Новая подзадача'>
							<FormInput
								name='subtaskTitle'
								placeholder='Что нужно сделать'
								value={subtaskTitle}
								onChange={(event) => setSubtaskTitle(event.target.value)}
							/>
						</FormField>
						<FormField title='Исполнитель'>
							<Select
								options={memberOptions}
								currentOption={
									memberOptions.find(
										(option) => option.id === subtaskAssigneeId
									) || null
								}
								onChooseOption={(option) =>
									setSubtaskAssigneeId(option?.id ?? null)
								}
								placeholder='Назначить исполнителя'
							/>
						</FormField>
						<Button
							type='submit'
							text='Добавить подзадачу'
							color='blue'
							isBlock={!subtaskTitle.trim()}
						/>
					</form>
				</div>
			)}
		</div>
	);
};
