export const studentHelpTypeOptions = [
	{ id: 1, name: 'Консультации по предметной области' },
	{ id: 2, name: 'Помощь в планировании и постановке задач' },
	{ id: 3, name: 'Экспертная оценка решения' },
	{ id: 4, name: 'Ревью материалов' },
] as const;

export type TStudentHelpTypeId = (typeof studentHelpTypeOptions)[number]['id'];

export const interactionFormatOptions = [
	{ id: 1, name: 'Очно' },
	{ id: 2, name: 'Онлайн' },
] as const;

export type TInteractionFormatId =
	(typeof interactionFormatOptions)[number]['id'];