import type { ITaskMember, TTaskMemberRole } from '../types/tasks';
import type { IGroup } from '../../../store/student/types';
import type { TeamMemberRole } from '../../../store/student/types';
import type { IWorkflowTeamInfo } from '../../../store/workflow/types';

import { mapWorkflowTeamInfoToTaskMembers } from './team-info';

const mapMemberRole = (role: TeamMemberRole): ITaskMember['role'] => {
	if (role === 'leader') {
		return 'leader';
	}

	return 'member';
};

export const pickWorkflowTaskMembers = (
	teamInfo: IWorkflowTeamInfo | null,
	group: IGroup | null
): ITaskMember[] => {
	const fromTeamInfo = mapWorkflowTeamInfoToTaskMembers(teamInfo);

	if (fromTeamInfo.length > 0) {
		return fromTeamInfo;
	}

	return mapGroupToTaskMembers(group);
};

export const mapGroupToTaskMembers = (group: IGroup | null): ITaskMember[] => {
	const team = group?.my_team;

	if (!team?.members?.length) {
		return [];
	}

	return team.members.map((member) => ({
		id: member.id,
		fullName: member.full_name,
		role: mapMemberRole(member.role),
	}));
};

export const resolveActorMemberRole = (
	actorId: number,
	group: IGroup | null,
	members: ITaskMember[],
	mentorIds: number[] = []
): TTaskMemberRole => {
	const member = members.find((item) => item.id === actorId);

	if (member) {
		return member.role;
	}

	const isMentor =
		mentorIds.includes(actorId) ||
		group?.mentors?.some((mentor) => mentor.id === actorId);

	if (isMentor) {
		return 'mentor';
	}

	return 'member';
};