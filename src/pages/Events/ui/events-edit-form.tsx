import type { FC } from 'react';
import type { IWorkflowEvent } from '../../Workflow/types/events';
import type {
	IEventAudienceGroupOption,
	IEventAudienceTeamOption,
	TEventAudienceMode,
} from '../lib/event-audience';

import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from '../../../store/store';
import {
	getInstituteGroupsAction,
	getInstituteTeamsAction,
} from '../../../store/controlGroup/actions';
import {
	getWorkflowEventDetailAction,
	getWorkflowEventTypesAction,
	getWorkflowEventsListAction,
	patchWorkflowEventStatusAction,
	updateWorkflowEventAction,
} from '../../../store/workflow-events/actions';
import type { TWorkflowEventDateType, TWorkflowEventFormat } from '../../../store/workflow-events/types';

import { Button } from '../../../shared/components/Button/ui/button';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { FormField } from '../../../shared/components/Form/components';
import { FormInput } from '../../../shared/components/Form/components/FormInput/form-input';
import { FormTextarea } from '../../../shared/components/Form/components/FormTextarea/form-textarea';
import { Select } from '../../../shared/components/Select/ui/select';
import { MultiSelectWithSearch } from '../../../shared/components/Select/ui/multi-select-with-search';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import { getWorkflowEventListStatusLabel } from '../lib/format-event-list';

import {
	buildEventAudiencePayload,
	eventAudienceModeOptions,
	isEventAudienceValid,
	mapInstituteTeamsToAudienceOptions,
} from '../lib/event-audience';
import {
	eventDateTypeOptions,
	eventFormatOptions,
	eventHourOptions,
	eventMinuteOptions,
	getEventDateTimeError,
	getEventFileError,
	getEventScheduleError,
	joinEventTime,
	parseEventStartsAtToForm,
	toEventStartsAtIso,
} from '../lib/event-form';

import styles from '../styles/events-create.module.scss';
import editStyles from '../styles/events-edit.module.scss';

const audienceModeSelectOptions = eventAudienceModeOptions.map((item) => ({
	id: item.id,
	label: item.label,
}));

const resolveAudienceMode = (
	detail: IWorkflowEvent,
	allGroupIds: number[]
): TEventAudienceMode => {
	if ((detail.teamSemesterIds?.length ?? 0) > 0) {
		return 'teams';
	}

	const groupIds = detail.studyGroupIds ?? [];

	if (
		allGroupIds.length > 0 &&
		groupIds.length === allGroupIds.length &&
		allGroupIds.every((id) => groupIds.includes(id))
	) {
		return 'all_groups';
	}

	return 'groups';
};

interface IEventsEditFormProps {
	eventId: number;
	onSaved: () => void;
}

export const EventsEditForm: FC<IEventsEditFormProps> = ({ eventId, onSaved }) => {
	const dispatch = useDispatch();
	const { showToast } = useToast();
	const { groups, teams, isLoadingGroups, isLoadingTeams } = useSelector(
		(state) => state.controlGroup
	);
	const {
		eventDetail,
		eventDetailId,
		isLoadingEventDetail,
		eventDetailError,
		eventTypes,
		isLoadingEventTypes,
		eventTypesLoaded,
		eventTypesError,
		isUpdating,
	} = useSelector((state) => state.workflowEvents);

	const [initializedForId, setInitializedForId] = useState<number | null>(null);
	const [audienceMode, setAudienceMode] =
		useState<TEventAudienceMode>('groups');
	const [selectedGroups, setSelectedGroups] = useState<
		IEventAudienceGroupOption[]
	>([]);
	const [selectedTeams, setSelectedTeams] = useState<IEventAudienceTeamOption[]>(
		[]
	);
	const [title, setTitle] = useState('');
	const [eventTypeId, setEventTypeId] = useState<number | null>(null);
	const [dateType, setDateType] = useState<TWorkflowEventDateType>('datetime');
	const [eventDate, setEventDate] = useState('');
	const [eventHour, setEventHour] = useState('');
	const [eventMinute, setEventMinute] = useState('');
	const [startDate, setStartDate] = useState('');
	const [endDate, setEndDate] = useState('');
	const [format, setFormat] = useState<TWorkflowEventFormat>('offline');
	const [location, setLocation] = useState('');
	const [description, setDescription] = useState('');
	const [file, setFile] = useState<File | null>(null);
	const [fileInputKey, setFileInputKey] = useState(0);
	const [removeExistingFile, setRemoveExistingFile] = useState(false);
	const [showErrors, setShowErrors] = useState(false);

	const isLoadingAudience = isLoadingGroups || isLoadingTeams;
	const isLoading =
		isLoadingEventDetail ||
		(isLoadingEventTypes && !eventTypesLoaded) ||
		isLoadingAudience;
	const eventTime = joinEventTime(eventHour, eventMinute);
	const canEdit = eventDetail?.canEdit !== false;
	const apiStatus = eventDetail?.apiStatus ?? 'planned';

	useEffect(() => {
		void dispatch(getInstituteGroupsAction());
		void dispatch(getInstituteTeamsAction());
		void dispatch(getWorkflowEventTypesAction());
	}, [dispatch]);

	useEffect(() => {
		setInitializedForId(null);
		void dispatch(getWorkflowEventDetailAction(eventId));
	}, [dispatch, eventId]);

	const groupOptions: IEventAudienceGroupOption[] = useMemo(
		() => groups.map((group) => ({ id: group.id, name: group.name })),
		[groups]
	);

	const teamOptions = useMemo(
		() => mapInstituteTeamsToAudienceOptions(teams),
		[teams]
	);

	const allGroupIds = useMemo(
		() => groupOptions.map((group) => group.id),
		[groupOptions]
	);

	useEffect(() => {
		if (
			eventDetailId !== eventId ||
			!eventDetail ||
			initializedForId === eventId ||
			isLoadingAudience ||
			groupOptions.length === 0
		) {
			return;
		}

		const mode = resolveAudienceMode(eventDetail, allGroupIds);
		const groupIds = eventDetail.studyGroupIds ?? [];
		const teamSemesterIds = eventDetail.teamSemesterIds ?? [];

		setAudienceMode(mode);
		setSelectedGroups(
			groupOptions.filter((group) => groupIds.includes(group.id))
		);
		setSelectedTeams(
			teamOptions.filter((team) => teamSemesterIds.includes(team.id))
		);
		setTitle(eventDetail.title);
		setEventTypeId(eventDetail.eventTypeId ?? null);
		setDateType(eventDetail.dateType ?? 'datetime');
		setFormat(eventDetail.format ?? 'offline');
		setLocation(eventDetail.locationRaw ?? '');
		setDescription(eventDetail.description ?? '');
		setStartDate(eventDetail.startDateRaw ?? '');
		setEndDate(eventDetail.endDateRaw ?? '');
		setRemoveExistingFile(false);
		setFile(null);
		setFileInputKey((key) => key + 1);

		const dateTimeFields = parseEventStartsAtToForm(eventDetail.startsAtIso);
		setEventDate(dateTimeFields.eventDate);
		setEventHour(dateTimeFields.eventHour);
		setEventMinute(dateTimeFields.eventMinute);
		setInitializedForId(eventId);
	}, [
		allGroupIds,
		eventDetail,
		eventDetailId,
		eventId,
		groupOptions,
		initializedForId,
		isLoadingAudience,
		teamOptions,
	]);

	const audiencePayload = useMemo(
		() =>
			buildEventAudiencePayload(
				audienceMode,
				allGroupIds,
				selectedGroups.map((group) => group.id),
				selectedTeams.map((team) => team.id)
			),
		[audienceMode, allGroupIds, selectedGroups, selectedTeams]
	);

	const audienceValid = isEventAudienceValid(
		audienceMode,
		allGroupIds,
		selectedGroups.map((group) => group.id),
		selectedTeams.map((team) => team.id)
	);

	const audienceModeMeta = eventAudienceModeOptions.find(
		(item) => item.id === audienceMode
	);

	const eventTypeOptions = useMemo(
		() => eventTypes.map((item) => ({ id: item.id, label: item.title })),
		[eventTypes]
	);

	const selectedEventType =
		eventTypeOptions.find((option) => option.id === eventTypeId) ?? null;
	const fileError = getEventFileError(file);
	const dateTimeError = getEventDateTimeError(
		eventDate,
		eventHour,
		eventMinute
	);
	const scheduleError = getEventScheduleError(dateType, startDate, endDate);
	const titleError = title.trim() ? '' : 'Укажите название';
	const typeError = eventTypeId ? '' : 'Выберите тип мероприятия';

	const existingFileLabel =
		eventDetail?.fileTitle?.trim() ||
		eventDetail?.fileOriginalName ||
		eventDetail?.materials?.[0]?.name;

	const refreshDetail = async () => {
		await dispatch(getWorkflowEventDetailAction(eventId));
	};

	const handleSave = async () => {
		setShowErrors(true);

		if (
			!canEdit ||
			isUpdating ||
			!audienceValid ||
			titleError ||
			typeError ||
			(dateType === 'datetime' ? dateTimeError : scheduleError) ||
			fileError ||
			eventTypeId === null
		) {
			return;
		}

		const startsAtIso =
			dateType === 'datetime'
				? toEventStartsAtIso(`${eventDate}T${eventTime}`)
				: null;

		if (dateType === 'datetime' && !startsAtIso) {
			return;
		}

		try {
			await dispatch(
				updateWorkflowEventAction({
					eventId,
					title: title.trim(),
					eventTypeId,
					dateType,
					startsAt: startsAtIso,
					startDate: dateType === 'date_range' ? startDate : null,
					endDate: dateType === 'date_range' ? endDate : null,
					format,
					location: location.trim(),
					description: description.trim(),
					studyGroupIds: audiencePayload.study_group_ids,
					teamSemesterIds: audiencePayload.team_semester_ids,
					file,
					removeFile: removeExistingFile && !file,
				})
			).unwrap();

			showToast({
				title: 'Изменения сохранены',
				text: 'Карточка мероприятия обновлена.',
				type: 'success',
			});
			onSaved();
		} catch (error) {
			showToast({
				title: 'Не удалось сохранить',
				text: typeof error === 'string' ? error : getErrorMessage(error),
				type: 'error',
			});
		}
	};

	const handleStatusChange = async (status: 'planned' | 'cancelled') => {
		if (!canEdit || isUpdating) {
			return;
		}

		try {
			await dispatch(
				patchWorkflowEventStatusAction({ eventId, status })
			).unwrap();

			showToast({
				title: status === 'cancelled' ? 'Мероприятие отменено' : 'Мероприятие восстановлено',
				text:
					status === 'cancelled'
						? 'Статус изменён на «Отменено».'
						: 'Статус снова «Запланировано».',
				type: 'success',
			});
			await refreshDetail();
			void dispatch(getWorkflowEventsListAction());
		} catch (error) {
			showToast({
				title: 'Не удалось изменить статус',
				text: typeof error === 'string' ? error : getErrorMessage(error),
				type: 'error',
			});
		}
	};

	if (eventDetailError) {
		return (
			<Notice type='error' title='Карточка мероприятия' text={eventDetailError} />
		);
	}

	if (isLoading || initializedForId !== eventId) {
		return (
			<div className={styles.loader}>
				<Preloader />
			</div>
		);
	}

	return (
		<div className={editStyles.shell}>
			<div className={editStyles.form}>
			<div className={editStyles.statusRow}>
				<span className={editStyles.statusLabel}>Статус</span>
				<span className={editStyles.statusValue}>
					{getWorkflowEventListStatusLabel(apiStatus)}
				</span>
			</div>

			{!canEdit && (
				<Notice
					type='info'
					title='Только просмотр'
					text='У вас нет прав на редактирование этого мероприятия.'
				/>
			)}

			{eventTypesError && (
				<Notice type='error' title='Типы мероприятий' text={eventTypesError} />
			)}

			<FormField
				title='Способ назначения'
				withInfo={Boolean(audienceModeMeta?.hint)}
				infoText={audienceModeMeta?.hint}>
				<Select
					options={audienceModeSelectOptions}
					currentOption={
						audienceModeSelectOptions.find((option) => option.id === audienceMode) ??
						null
					}
					onChooseOption={(option) => {
						if (option?.id) {
							setAudienceMode(option.id);
						}
					}}
					valueKey='id'
					labelKey='label'
					width='full'
				/>
			</FormField>

			{audienceMode === 'groups' && (
				<FormField title='Учебные группы'>
					<MultiSelectWithSearch
						options={groupOptions}
						selectedOptions={selectedGroups}
						onChange={setSelectedGroups}
						valueKey='id'
						labelKey='name'
						placeholder='Выберите одну или несколько групп'
						searchPlaceholder='Поиск по группе...'
						listHeight='200'
					/>
				</FormField>
			)}

			{audienceMode === 'teams' && (
				<FormField title='Команды'>
					<MultiSelectWithSearch
						options={teamOptions}
						selectedOptions={selectedTeams}
						onChange={setSelectedTeams}
						valueKey='id'
						labelKey='label'
						placeholder='Выберите одну или несколько команд'
						searchPlaceholder='Команда или учебная группа...'
						listHeight='200'
					/>
				</FormField>
			)}

			<FormField
				title='Название'
				fieldError={{
					text: titleError,
					isShow: showErrors && Boolean(titleError),
				}}>
				<FormInput
					name='eventTitle'
					value={title}
					placeholder='Название мероприятия'
					onChange={(event) => setTitle(event.target.value)}
					disabled={!canEdit}
				/>
			</FormField>

			<FormField
				title='Тип'
				fieldError={{
					text: typeError,
					isShow: showErrors && Boolean(typeError),
				}}>
				<Select
					options={eventTypeOptions}
					currentOption={selectedEventType}
					onChooseOption={(option) =>
						setEventTypeId(typeof option?.id === 'number' ? option.id : null)
					}
					valueKey='id'
					labelKey='label'
					width='full'
					placeholder='Выберите тип'
				/>
			</FormField>

			<FormField title='Формат даты'>
				<Select
					options={eventDateTypeOptions}
					currentOption={
						eventDateTypeOptions.find((option) => option.id === dateType) ?? null
					}
					onChooseOption={(option) => {
						if (option?.id === 'datetime' || option?.id === 'date_range') {
							setDateType(option.id);
						}
					}}
					valueKey='id'
					labelKey='label'
					width='full'
				/>
			</FormField>

			{dateType === 'datetime' ? (
				<div className={styles.schedule}>
					<FormField
						title='Дата'
						fieldError={{
							text: dateTimeError,
							isShow: showErrors && Boolean(dateTimeError),
						}}>
						<FormInput
							type='date'
							name='eventDate'
							value={eventDate}
							onChange={(event) => setEventDate(event.target.value)}
							disabled={!canEdit}
						/>
					</FormField>
					<FormField title='Время'>
						<div className={styles.time}>
							<Select
								options={eventHourOptions}
								currentOption={
									eventHourOptions.find((option) => option.id === eventHour) ??
									null
								}
								onChooseOption={(option) =>
									setEventHour(typeof option?.id === 'string' ? option.id : '')
								}
								valueKey='id'
								labelKey='label'
								width='full'
								placeholder='ЧЧ'
							/>
							<span className={styles.time__sep}>:</span>
							<Select
								options={eventMinuteOptions}
								currentOption={
									eventMinuteOptions.find(
										(option) => option.id === eventMinute
									) ?? null
								}
								onChooseOption={(option) =>
									setEventMinute(
										typeof option?.id === 'string' ? option.id : ''
									)
								}
								valueKey='id'
								labelKey='label'
								width='full'
								placeholder='ММ'
							/>
						</div>
					</FormField>
				</div>
			) : (
				<>
					<FormField
						title='Дата начала'
						fieldError={{
							text: scheduleError,
							isShow: showErrors && Boolean(scheduleError),
						}}>
						<FormInput
							type='date'
							name='startDate'
							value={startDate}
							onChange={(event) => setStartDate(event.target.value)}
							disabled={!canEdit}
						/>
					</FormField>
					<FormField title='Дата окончания'>
						<FormInput
							type='date'
							name='endDate'
							value={endDate}
							min={startDate || undefined}
							onChange={(event) => setEndDate(event.target.value)}
							disabled={!canEdit}
						/>
					</FormField>
				</>
			)}

			<FormField title='Формат'>
				<Select
					options={eventFormatOptions}
					currentOption={
						eventFormatOptions.find((option) => option.id === format) ?? null
					}
					onChooseOption={(option) => {
						if (option?.id === 'offline' || option?.id === 'online') {
							setFormat(option.id);
						}
					}}
					valueKey='id'
					labelKey='label'
					width='full'
				/>
			</FormField>

			<FormField title='Место или ссылка'>
				<FormInput
					name='location'
					value={location}
					placeholder='Аудитория или ссылка'
					onChange={(event) => setLocation(event.target.value)}
					disabled={!canEdit}
				/>
			</FormField>

			<FormField title='Описание'>
				<FormTextarea
					name='description'
					value={description}
					placeholder='О чём мероприятие'
					onChange={(event) => setDescription(event.target.value)}
				/>
			</FormField>

			<FormField
				title='Файл'
				fieldError={{
					text: fileError,
					isShow: Boolean(fileError),
				}}>
				{existingFileLabel && !removeExistingFile && !file && (
					<p className={editStyles.existingFile}>{existingFileLabel}</p>
				)}
				{canEdit && (
					<>
						<label className={styles.filePick}>
							<span
								className={
									file ? styles.filePick__name : styles.filePick__placeholder
								}>
								{file ? file.name : 'Выберите новый файл'}
							</span>
							<input
								key={fileInputKey}
								className={styles.filePick__input}
								type='file'
								onChange={(event) => {
									setFile(event.target.files?.[0] ?? null);
									setRemoveExistingFile(false);
								}}
							/>
						</label>
						<div className={editStyles.fileActions}>
							{file && (
								<Button
									type='button'
									text='Убрать новый файл'
									color='cancel'
									onClick={() => {
										setFile(null);
										setFileInputKey((key) => key + 1);
									}}
								/>
							)}
							{existingFileLabel && !file && !removeExistingFile && (
								<Button
									type='button'
									text='Удалить текущий файл'
									color='red'
									onClick={() => setRemoveExistingFile(true)}
								/>
							)}
							{removeExistingFile && !file && (
								<Button
									type='button'
									text='Не удалять файл'
									color='cancel'
									onClick={() => setRemoveExistingFile(false)}
								/>
							)}
						</div>
					</>
				)}
			</FormField>

			{showErrors && !audienceValid && (
				<Notice
					type='info'
					title='Получатели'
					text='Выберите хотя бы одну учебную группу или команду.'
				/>
			)}
			</div>

			<div className={editStyles.actions}>
				<div className={editStyles.actionsStart}>
					{canEdit && apiStatus === 'planned' && (
						<Button
							type='button'
							text='Отменить мероприятие'
							color='red'
							isBlock={isUpdating}
							onClick={() => {
								void handleStatusChange('cancelled');
							}}
						/>
					)}
					{canEdit && apiStatus === 'cancelled' && (
						<Button
							type='button'
							text='Вернуть в план'
							color='cancel'
							isBlock={isUpdating}
							onClick={() => {
								void handleStatusChange('planned');
							}}
						/>
					)}
				</div>
				<div className={editStyles.actionsSave}>
					<Button
						type='button'
						text={isUpdating ? 'Сохранение…' : 'Сохранить'}
						color='blue'
						isBlock={!canEdit || isUpdating}
						onClick={() => {
							void handleSave();
						}}
					/>
				</div>
			</div>
		</div>
	);
};