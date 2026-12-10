export enum EPAGESROUTES {
	APPLY = '/apply',
	PRIVACY = '/privacy',
	LOGIN = '/login',
	REGISTRATION_STUDENT = '/student-registration',
	REGISTRATION = '/registration',
	FORGOT_PASSWORD = '/forgot-password',
	RESET_PASSWORD = '/reset_password',
	NOT_FOUND = '*',
}

export enum EMAINROUTES {
	HOME = 'home',
	NEW_APP = 'new-application',
	MY_APPS = 'my-applications',
	EXTERNAL_APPS = 'external-applications',
	COORDINATION = 'coordination',
	STRUCTURE = 'structure',
	TRACK = 'track',
	EVENTS = 'events',
	STATS = 'stats',
	DASHBOARD = 'dashboard',
	CONTROL = 'control',
	GROUP = 'group',
	TEAM = 'team',
	SHOWCASE = 'showcase',
	WORKFLOW = 'workflow',
	CONTROL_GROUP = 'control-group',
	MY_GROUPS = 'my-groups',
}

/** Скрытые маршруты: не показываются в меню */
export const HIDDEN_ROUTES = {
	INSTITUTE_CARD_IMAGE_LAB: 'internal/institute/card-image-lab',
	EMPLOYEE_PROJECT_SUPPORT: 'internal/staff/project-support',
	EXPERTS_SHOWCASE: 'internal/experts/showcase',
} as const;
