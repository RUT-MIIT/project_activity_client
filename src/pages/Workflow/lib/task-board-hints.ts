import type { TTaskMemberRole } from '../types/tasks';

export const workflowTeamTasksSubtitle =
	'Ведите карточки по этапам проекта, прикрепляйте артефакты и отслеживайте прогресс команды.';

export interface IWorkflowTeamTasksRoleSection {
	role: TTaskMemberRole;
	title: string;
	avatarFirstName: string;
	avatarLastName: string;
	items: string[];
}

export const workflowTeamTasksRoleSections: IWorkflowTeamTasksRoleSection[] = [
	{
		role: 'leader',
		title: 'Капитан',
		avatarFirstName: '',
		avatarLastName: '',
		items: [
			'Создаёт задачи и назначает исполнителей.',
			'Передаёт задачи на проверку.',
		],
	},
	{
		role: 'member',
		title: 'Исполнитель',
		avatarFirstName: 'И',
		avatarLastName: 'С',
		items: [
			'Выполняет назначенные задачи.',
			'Может создавать подзадачи.',
		],
	},
	{
		role: 'mentor',
		title: 'Наставник',
		avatarFirstName: '',
		avatarLastName: '',
		items: ['Выставляет статус «Выполнено» после проверки.'],
	},
];