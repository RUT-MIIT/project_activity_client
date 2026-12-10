import type { IGroup } from '../../../store/student/types';

/** Id команды в семестре для синхронизации Quickdraw-доски (WebSocket / API). */
export const resolveWorkflowBoardTeamId = (
	workflowTeamSemesterId: number | null,
	group: IGroup | null | undefined
): number | null => {
	if (workflowTeamSemesterId) {
		return workflowTeamSemesterId;
	}

	const myTeam = group?.my_team;

	return myTeam?.team_semester_id ?? myTeam?.id ?? null;
};