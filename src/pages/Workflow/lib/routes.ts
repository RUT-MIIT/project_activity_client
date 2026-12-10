import { EMAINROUTES } from '../../../shared/utils/routes';

export const parseWorkflowTeamSemesterIdParam = (
	value: string | undefined
): number | null => {
	if (!value) {
		return null;
	}

	const parsed = Number(value);

	if (!Number.isFinite(parsed) || parsed <= 0) {
		return null;
	}

	return parsed;
};

export const buildWorkflowRootPath = (teamSemesterId: number) =>
	`/${EMAINROUTES.WORKFLOW}/${teamSemesterId}`;

export const buildWorkflowTabPath = (
	teamSemesterId: number,
	tab: string
) => `${buildWorkflowRootPath(teamSemesterId)}/${tab}`;

export const WORKFLOW_DEFAULT_TAB = 'overview';