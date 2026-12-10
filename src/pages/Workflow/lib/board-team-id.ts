import type { IGroup } from '../../../store/student/types';
import type { IWorkflowTeamInfo } from '../../../store/workflow/types';

/** Запись команды в семестре — для REST (`semester_id` в `/teams/my-team/board/`). */
export const resolveWorkflowBoardSemesterId = (
	workflowTeamSemesterId: number | null,
	teamInfo: IWorkflowTeamInfo | null | undefined,
	group: IGroup | null | undefined
): number | null => {
	if (workflowTeamSemesterId) {
		return workflowTeamSemesterId;
	}

	if (teamInfo?.id) {
		return teamInfo.id;
	}

	const myTeam = group?.my_team;

	return myTeam?.team_semester_id ?? null;
};

/** Id команды (Team) — для WebSocket `/ws/teams/{teamId}/board/`. */
export const resolveWorkflowBoardSocketTeamId = (
	teamInfo: IWorkflowTeamInfo | null | undefined,
	group: IGroup | null | undefined
): number | null => {
	if (teamInfo?.teamId) {
		return teamInfo.teamId;
	}

	const myTeam = group?.my_team;

	return myTeam?.id ?? null;
};