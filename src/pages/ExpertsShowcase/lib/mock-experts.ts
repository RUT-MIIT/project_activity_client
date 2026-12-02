import type { IExpertCardProfile } from '../../EmployeeProjectSupport/lib/expert-profile';

export const mockExpertsShowcase: IExpertCardProfile[] = [
	{
		id: 101,
		fullName: 'Смирнов Алексей Петрович',
		department: 'Кафедра информационных технологий',
		position: 'Старший преподаватель',
		expertiseAreaIds: [1, 8],
		experienceDescription:
			'Более 10 лет в разработке веб-приложений и наставничестве студенческих команд. Помогал с архитектурой backend, code review и подготовкой к защитам.',
		helpTypeIds: [1, 3, 4],
		interactionFormatIds: [1, 2],
		contacts: 'smirnov.ap@emiit.ru, ауд. 204',
		readyToConsult: true,
	},
	{
		id: 102,
		fullName: 'Козлова Марина Игоревна',
		department: 'Институт дизайна и рекламы',
		position: 'Доцент',
		expertiseAreaIds: [2, 6],
		experienceDescription:
			'UX/UI-дизайн, брендинг и визуальная коммуникация. Консультирую по пользовательским сценариям, прототипам и презентационным материалам.',
		helpTypeIds: [1, 2, 4],
		interactionFormatIds: [1],
		contacts: 'kozlova.mi@emiit.ru, ауд. 118',
		readyToConsult: true,
	},
	{
		id: 103,
		fullName: 'Волков Дмитрий Сергеевич',
		department: 'Кафедра экономики и менеджмента',
		position: 'Инженер-экономист',
		expertiseAreaIds: [3, 7],
		experienceDescription:
			'Аналитика рынка, финансовое моделирование и оценка экономической эффективности проектов. Работал с отраслевыми заказчиками.',
		helpTypeIds: [1, 2, 3],
		interactionFormatIds: [2],
		contacts: 'volkov.ds@emiit.ru',
		readyToConsult: true,
	},
	{
		id: 104,
		fullName: 'Новикова Елена Александровна',
		department: 'Кафедра управления проектами',
		position: 'Руководитель образовательных программ',
		expertiseAreaIds: [4, 6],
		experienceDescription:
			'Agile и классическое проектное управление. Помогаю ставить цели, декомпозировать работу и выстраивать коммуникацию в команде.',
		helpTypeIds: [2, 3],
		interactionFormatIds: [1, 2],
		contacts: 'novikova.ea@emiit.ru, ауд. 312',
		readyToConsult: true,
	},
	{
		id: 105,
		fullName: 'Романов Илья Викторович',
		department: 'Кафедра маркетинга',
		position: 'Практикующий маркетолог',
		expertiseAreaIds: [5, 3],
		experienceDescription:
			'SMM, продвижение образовательных продуктов и исследование аудитории. Поддерживаю команды на этапе упаковки идеи и выхода на рынок.',
		helpTypeIds: [1, 4],
		interactionFormatIds: [2],
		contacts: 'romanov.iv@emiit.ru',
		readyToConsult: true,
	},
	{
		id: 106,
		fullName: 'Фёдорова Анна Михайловна',
		department: 'Лаборатория качества ПО',
		position: 'Ведущий инженер по тестированию',
		expertiseAreaIds: [8, 1],
		experienceDescription:
			'Автоматизация тестирования, нагрузочные проверки и аудит качества релизов. Помогаю формулировать критерии приёмки и чек-листы.',
		helpTypeIds: [3, 4],
		interactionFormatIds: [1],
		contacts: 'fedorova.am@emiit.ru, ауд. 407',
		readyToConsult: true,
	},
];