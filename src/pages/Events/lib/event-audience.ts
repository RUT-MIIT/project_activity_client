import type { IInstituteTeam } from '../../../store/controlGroup/types';
import type { IResponsibleGroup } from '../../../store/controlGroup/types';

/** Как выбираем получателей на форме создания мероприятия. */
export type TEventAudienceMode = 'all_groups' | 'groups' | 'teams';

export const eventAudienceModeOptions: {
	id: TEventAudienceMode;
	label: string;
	hint: string;
}[] = [
	{
		id: 'all_groups',
		label: 'Все группы института',
		hint: 'Мероприятие для всех групп института и всех команд в этих группах.',
	},
	{
		id: 'groups',
		label: 'Выбранные группы',
		hint: 'Мероприятие для выбранных групп и всех команд в этих группах.',
	},
	{
		id: 'teams',
		label: 'Выбранные команды',
		hint: 'Мероприятие только для выбранных команд.',
	},
];

export type IEventAudienceGroupOption = Pick<IResponsibleGroup, 'id' | 'name'>;

export type IEventAudienceTeamOption = {
	id: number;
	name: string;
	studyGroupId: number;
	studyGroupName: string;
	label: string;
};

export const mapInstituteTeamsToAudienceOptions = (
	teams: IInstituteTeam[]
): IEventAudienceTeamOption[] =>
	teams.map((team) => ({
		id: team.id,
		name: team.name,
		studyGroupId: team.studyGroup.id,
		studyGroupName: team.studyGroup.name,
		label: `${team.name} · ${team.studyGroup.name}`,
	}));

export const buildEventAudiencePayload = (
	mode: TEventAudienceMode,
	allGroupIds: number[],
	selectedGroupIds: number[],
	selectedTeamSemesterIds: number[]
): { study_group_ids: number[]; team_semester_ids: number[] } => {
	switch (mode) {
		case 'all_groups':
			return {
				study_group_ids: allGroupIds,
				team_semester_ids: [],
			};
		case 'groups':
			return {
				study_group_ids: selectedGroupIds,
				team_semester_ids: [],
			};
		case 'teams':
			return {
				study_group_ids: [],
				team_semester_ids: selectedTeamSemesterIds,
			};
		default:
			return { study_group_ids: [], team_semester_ids: [] };
	}
};

export const isEventAudienceValid = (
	mode: TEventAudienceMode,
	allGroupIds: number[],
	selectedGroupIds: number[],
	selectedTeamSemesterIds: number[]
) => {
	const { study_group_ids, team_semester_ids } = buildEventAudiencePayload(
		mode,
		allGroupIds,
		selectedGroupIds,
		selectedTeamSemesterIds
	);

	return study_group_ids.length > 0 || team_semester_ids.length > 0;
};