/** Роли сотрудников, которым доступна анкета (скрытый маршрут) */
const EMPLOYEE_PROJECT_SUPPORT_ROLES = new Set([
	'mentor',
	'employee',
	'tutor',
	'institute_validator',
	'department_validator',
	'cpds',
	'admin',
]);

export const canAccessEmployeeProjectSupportForm = (role?: string | null) =>
	Boolean(role && EMPLOYEE_PROJECT_SUPPORT_ROLES.has(role));