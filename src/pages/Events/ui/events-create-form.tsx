import type { FC } from 'react';
import type { ITag } from '../../../store/catalog/types';
import type {
	IEventAudienceGroupOption,
	IEventAudienceTeamOption,
	TEventAudienceMode,
} from '../lib/event-audience';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';
import {
	getInstituteGroupsAction,
	getInstituteTeamsAction,
} from '../../../store/controlGroup/actions';
import { EMAINROUTES } from '../../../shared/utils/routes';

import { Card, CardControl } from '../../../shared/components/Card/ui';
import { Button } from '../../../shared/components/Button/ui/button';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { FormField } from '../../../shared/components/Form/components';
import { FormInput } from '../../../shared/components/Form/components/FormInput/form-input';
import { FormTextarea } from '../../../shared/components/Form/components/FormTextarea/form-textarea';
import { Select } from '../../../shared/components/Select/ui/select';
import { MultiSelectWithSearch } from '../../../shared/components/Select/ui/multi-select-with-search';
import { TagList } from '../../../shared/components/Tag/ui/tag-list';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';

import {
	createWorkflowEventAction,
	getWorkflowEventTypesAction,
} from '../../../store/workflow-events/actions';
import type { TWorkflowEventDateType, TWorkflowEventFormat } from '../../../store/workflow-events/types';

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
	todayDateInputValue,
	toEventStartsAtIso,
} from '../lib/event-form';

import styles from '../styles/events-create.module.scss';

const audienceModeSelectOptions = eventAudienceModeOptions.map((item) => ({
	id: item.id,
	label: item.label,
}));

export const EventsCreateForm: FC = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { groups, teams, isLoadingGroups, isLoadingTeams } = useSelector(
		(state) => state.controlGroup
	);
	const {
		eventTypes,
		isLoadingEventTypes,
		eventTypesLoaded,
		eventTypesError,
		isCreating,
	} = useSelector((state) => state.workflowEvents);
	const { showToast } = useToast();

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
	const [showErrors, setShowErrors] = useState(false);
	const isLoadingAudience = isLoadingGroups || isLoadingTeams;
	const today = todayDateInputValue();
	const eventTime = joinEventTime(eventHour, eventMinute);

	useEffect(() => {
		void dispatch(getInstituteGroupsAction());
		void dispatch(getInstituteTeamsAction());
		void dispatch(getWorkflowEventTypesAction());
	}, [dispatch]);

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

	const selectedAudienceTags: ITag[] = useMemo(() => {
		if (audienceMode === 'all_groups') {
			return groupOptions.map((group) => ({
				id: group.id,
				name: group.name,
			}));
		}

		if (audienceMode === 'groups') {
			return selectedGroups.map((group) => ({
				id: group.id,
				name: group.name,
			}));
		}

		return selectedTeams.map((team) => ({
			id: team.id,
			name: team.label,
		}));
	}, [audienceMode, groupOptions, selectedGroups, selectedTeams]);

	const handleModeChange = (mode: TEventAudienceMode | null) => {
		if (!mode) {
			return;
		}

		setAudienceMode(mode);
	};

	const handleRemoveAudienceTag = (id: number) => {
		if (audienceMode === 'all_groups') {
			setAudienceMode('groups');
			setSelectedGroups(groupOptions.filter((group) => group.id !== id));

			return;
		}

		if (audienceMode === 'groups') {
			setSelectedGroups((prev) => prev.filter((group) => group.id !== id));

			return;
		}

		setSelectedTeams((prev) => prev.filter((team) => team.id !== id));
	};

	const handleClearAudience = () => {
		if (audienceMode === 'all_groups') {
			setAudienceMode('groups');
		}

		setSelectedGroups([]);
		setSelectedTeams([]);
	};

	const goToEventsList = () => navigate(`/${EMAINROUTES.EVENTS}`);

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

	useEffect(() => {
		if (eventTypeId !== null || eventTypes.length === 0) {
			return;
		}

		setEventTypeId(eventTypes[0].id);
	}, [eventTypeId, eventTypes]);

	const handleCreate = async () => {
		setShowErrors(true);

		if (
			isLoadingAudience ||
			isLoadingEventTypes ||
			!audienceValid ||
			titleError ||
			typeError ||
			(dateType === 'datetime' ? dateTimeError : scheduleError) ||
			fileError ||
			eventTypeId === null ||
			isCreating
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
				createWorkflowEventAction({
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
				})
			).unwrap();

			showToast({
				title: 'Мероприятие создано',
				text: 'Оно появится в списке мероприятий текущего семестра.',
				type: 'success',
			});
			goToEventsList();
		} catch (error) {
			showToast({
				title: 'Не удалось создать мероприятие',
				text: typeof error === 'string' ? error : getErrorMessage(error),
				type: 'error',
			});
		}
	};

	const selectedAudienceEmptyText =
		audienceMode === 'teams'
			? 'Команды пока не выбраны'
			: 'Группы пока не выбраны';

	const selectedAudienceBlock = !isLoadingAudience ? (
		<div className={styles.selected}>
			<h3 className={styles.selected__title}>Выбранные получатели</h3>
			<TagList
				items={selectedAudienceTags}
				emptyText={selectedAudienceEmptyText}
				onRemove={handleRemoveAudienceTag}
			/>
			<CardControl>
				<Button
					type='button'
					text='Очистить'
					color='red'
					style={{ margin: '0 auto 0 0' }}
					onClick={handleClearAudience}
					isBlock={selectedAudienceTags.length < 1}
				/>
			</CardControl>
		</div>
	) : null;

	return (
		<div className={styles.page}>
			<div className={styles.toolbar}>
				<Button
					type='button'
					text='К списку мероприятий'
					color='cancel'
					withIcon={{
						type: 'back',
						color: 'black',
						position: 'left',
					}}
					onClick={goToEventsList}
				/>
			</div>

			<div className={styles.layout}>
				<div className={styles.column}>
					<Card title='Получатели' subtitle='Кому назначить мероприятие'>
						{isLoadingAudience ? (
							<div className={styles.loader}>
								<Preloader />
							</div>
						) : (
							<>
								<FormField
									title='Способ назначения'
									withInfo={Boolean(audienceModeMeta?.hint)}
									infoText={audienceModeMeta?.hint}>
									<Select
										options={audienceModeSelectOptions}
										currentOption={
											audienceModeSelectOptions.find(
												(option) => option.id === audienceMode
											) ?? null
										}
										onChooseOption={(option) =>
											handleModeChange(option?.id ?? null)
										}
										valueKey='id'
										labelKey='label'
										width='full'
									/>
								</FormField>

								{audienceMode === 'all_groups' && selectedAudienceBlock}

								{audienceMode === 'groups' && (
									<>
										<FormField title='Учебные группы'>
											<MultiSelectWithSearch
												options={groupOptions}
												selectedOptions={selectedGroups}
												onChange={setSelectedGroups}
												valueKey='id'
												labelKey='name'
												placeholder='Выберите одну или несколько групп'
												searchPlaceholder='Поиск по группе...'
												listHeight='240'
											/>
										</FormField>
										{selectedAudienceBlock}
									</>
								)}

								{audienceMode === 'teams' && (
									<>
										<FormField title='Команды'>
											<MultiSelectWithSearch
												options={teamOptions}
												selectedOptions={selectedTeams}
												onChange={setSelectedTeams}
												valueKey='id'
												labelKey='label'
												placeholder='Выберите одну или несколько команд'
												searchPlaceholder='Команда или учебная группа...'
												listHeight='240'
											/>
										</FormField>
										{selectedAudienceBlock}
									</>
								)}
							</>
						)}
					</Card>
				</div>

				<div className={styles.column}>
					<Card
						title='Параметры мероприятия'
						subtitle='Тип, дата, формат и описание'>
						{isLoadingEventTypes && !eventTypesLoaded ? (
							<div className={styles.loader}>
								<Preloader />
							</div>
						) : (
							<>
								{eventTypesError && (
									<Notice
										type='error'
										title='Типы мероприятий'
										text={eventTypesError}
									/>
								)}
								{eventTypesLoaded &&
									!eventTypesError &&
									eventTypes.length === 0 && (
										<Notice
											type='info'
											title='Нет доступных типов'
											text='Для вашей роли сейчас нельзя создать мероприятие.'
										/>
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
									/>
								</FormField>
								<FormField
									title='Тип'
									withInfo={Boolean(
										eventTypes.find((item) => item.id === eventTypeId)
											?.description
									)}
									infoText={
										eventTypes.find((item) => item.id === eventTypeId)
											?.description
									}
									fieldError={{
										text: typeError,
										isShow: showErrors && Boolean(typeError),
									}}>
									<Select
										options={eventTypeOptions}
										currentOption={selectedEventType}
										onChooseOption={(option) =>
											setEventTypeId(
												typeof option?.id === 'number' ? option.id : null
											)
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
											eventDateTypeOptions.find(
												(option) => option.id === dateType
											) ?? null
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
												min={today}
												onChange={(event) => setEventDate(event.target.value)}
											/>
										</FormField>
										<FormField title='Время'>
											<div className={styles.time}>
												<Select
													options={eventHourOptions}
													currentOption={
														eventHourOptions.find(
															(option) => option.id === eventHour
														) ?? null
													}
													onChooseOption={(option) =>
														setEventHour(
															typeof option?.id === 'string'
																? option.id
																: ''
														)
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
															typeof option?.id === 'string'
																? option.id
																: ''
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
												min={today}
												onChange={(event) => setStartDate(event.target.value)}
											/>
										</FormField>
										<FormField title='Дата окончания'>
											<FormInput
												type='date'
												name='endDate'
												value={endDate}
												min={startDate || today}
												onChange={(event) => setEndDate(event.target.value)}
											/>
										</FormField>
									</>
								)}
								<FormField title='Формат'>
									<Select
										options={eventFormatOptions}
										currentOption={
											eventFormatOptions.find(
												(option) => option.id === format
											) ?? null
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
								<FormField
									title='Место или ссылка'
									withInfo
									infoText='Для очной встречи укажите аудиторию, для онлайн — ссылку на созвон.'>
									<FormInput
										name='location'
										value={location}
										placeholder='Аудитория или ссылка'
										onChange={(event) => setLocation(event.target.value)}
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
									withInfo
									infoText='Необязательно, до 20 МБ.'
									fieldError={{
										text: fileError,
										isShow: Boolean(fileError),
									}}>
									<label className={styles.filePick}>
										<span
											className={
												file ? styles.filePick__name : styles.filePick__placeholder
											}>
											{file ? file.name : 'Выберите файл'}
										</span>
										<input
											key={fileInputKey}
											className={styles.filePick__input}
											type='file'
											onChange={(event) => {
												const nextFile = event.target.files?.[0] ?? null;
												setFile(nextFile);
											}}
										/>
									</label>
									{file && (
										<Button
											type='button'
											text='Убрать файл'
											color='cancel'
											onClick={() => {
												setFile(null);
												setFileInputKey((key) => key + 1);
											}}
										/>
									)}
								</FormField>
							</>
						)}
					</Card>
				</div>
			</div>

			<div className={styles.actions}>
				{showErrors && !audienceValid && (
					<Notice
						type='info'
						title='Получатели'
						text='Выберите хотя бы одну учебную группу или команду.'
					/>
				)}
				<CardControl withMarginAuto>
					<Button
						type='button'
						text={isCreating ? 'Создание…' : 'Создать'}
						color='blue'
						isBlock={isCreating}
						onClick={() => {
							void handleCreate();
						}}
					/>
				</CardControl>
			</div>
		</div>
	);
};