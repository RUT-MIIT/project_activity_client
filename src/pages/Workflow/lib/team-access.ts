import type { IGroup } from '../../../store/student/types';
import type { IUser } from '../../../store/user/types';

import { EROLES } from '../../../shared/utils/roles';
import { isWorkflowStaffUser } from './task-permissions';

export type TWorkflowTeamAccess = 'loading' | 'allowed' | 'denied';

export const getStudentWorkflowTeamSemesterId = (
	group: IGroup | null | undefined
) => {
	const myTeam = group?.my_team;

	return myTeam?.team_semester_id ?? myTeam?.id ?? null;
};

export const resolveWorkflowTeamAccess = ({
	user,
	routeTeamSemesterId,
	studentGroupReady,
	group,
	mentorTeamIds,
}: {
	user: IUser | null | undefined;
	routeTeamSemesterId: number | null;
	studentGroupReady: boolean;
	group: IGroup | null | undefined;
	mentorTeamIds: number[] | null;
}): TWorkflowTeamAccess => {
	if (!user || !routeTeamSemesterId) {
		return 'loading';
	}

	if (isWorkflowStaffUser(user)) {
		return 'allowed';
	}

	if (user.role === EROLES.STUDENT) {
		if (!studentGroupReady) {
			return 'loading';
		}

		return getStudentWorkflowTeamSemesterId(group) === routeTeamSemesterId
			? 'allowed'
			: 'denied';
	}

	if (!mentorTeamIds) {
		return 'loading';
	}

	return mentorTeamIds.includes(routeTeamSemesterId) ? 'allowed' : 'denied';
};
