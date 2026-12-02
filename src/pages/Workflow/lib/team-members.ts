import type { ITaskMember } from '../types/tasks';
import type { IGroup } from '../../../store/student/types';
import type { TeamMemberRole } from '../../../store/student/types';

const mapMemberRole = (role: TeamMemberRole): ITaskMember['role'] => {
	if (role === 'leader') {
		return 'leader';
	}

	return 'member';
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