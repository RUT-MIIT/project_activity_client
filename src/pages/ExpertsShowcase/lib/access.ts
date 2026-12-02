const EXPERTS_SHOWCASE_ROLES = new Set([
	'student',
	'mentor',
	'employee',
	'tutor',
	'institute_validator',
	'department_validator',
	'cpds',
	'admin',
]);

export const canAccessExpertsShowcase = (role?: string | null) =>
	Boolean(role && EXPERTS_SHOWCASE_ROLES.has(role));