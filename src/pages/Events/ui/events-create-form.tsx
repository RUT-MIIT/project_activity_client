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
import { Select } from '../../../shared/components/Select/ui/select';
import { MultiSelectWithSearch } from '../../../shared/components/Select/ui/multi-select-with-search';
import { TagList } from '../../../shared/components/Tag/ui/tag-list';
import { Text } from '../../../shared/components/Typography';

import {
	eventAudienceModeOptions,
	mapInstituteTeamsToAudienceOptions,
} from '../lib/event-audience';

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

	const [audienceMode, setAudienceMode] =
		useState<TEventAudienceMode>('groups');
	const [selectedGroups, setSelectedGroups] = useState<
		IEventAudienceGroupOption[]
	>([]);
	const [selectedTeams, setSelectedTeams] = useState<IEventAudienceTeamOption[]>(
		[]
	);
	const isLoadingAudience = isLoadingGroups || isLoadingTeams;

	useEffect(() => {
		void dispatch(getInstituteGroupsAction());
		void dispatch(getInstituteTeamsAction());
	}, [dispatch]);

	const groupOptions: IEventAudienceGroupOption[] = useMemo(
		() => groups.map((group) => ({ id: group.id, name: group.name })),
		[groups]
	);

	const teamOptions = useMemo(
		() => mapInstituteTeamsToAudienceOptions(teams),
		[teams]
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
						<Text
							text='На следующем шаге подключим типы мероприятий и отправку на сервер.'
							color='grey'
						/>
					</Card>
				</div>
			</div>
		</div>
	);
};