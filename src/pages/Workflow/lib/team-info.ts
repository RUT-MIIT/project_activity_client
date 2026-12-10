import type { IOverviewMentor } from '../types/overview';
import type { ITaskMember } from '../types/tasks';
import type {
	IWorkflowTeamInfo,
	IWorkflowTeamInfoMentor,
} from '../../../store/workflow/types';

const mapMemberRole = (role: string): ITaskMember['role'] => {
	if (role === 'leader') {
		return 'leader';
	}

	return 'member';
};

export const mapWorkflowTeamInfoToTaskMembers = (
	teamInfo: IWorkflowTeamInfo | null
): ITaskMember[] => {
	if (!teamInfo?.members.length) {
		return [];
	}

	return teamInfo.members.map((member) => ({
		id: member.id,
		fullName: member.fullName,
		role: mapMemberRole(member.role),
	}));
};

export const mapWorkflowTeamMentorToOverview = (
	mentor: IWorkflowTeamInfoMentor
): IOverviewMentor => ({
	id: mentor.id,
	firstName: mentor.firstName,
	lastName: mentor.lastName,
	middleName: mentor.middleName ?? undefined,
	position: mentor.position ?? undefined,
	email: mentor.email,
	academicDegree: mentor.academicDegree ?? undefined,
	academicTitle: mentor.academicTitle ?? undefined,
});

export const getWorkflowTeamMentorIds = (
	teamInfo: IWorkflowTeamInfo | null
): number[] => teamInfo?.mentors.map((mentor) => mentor.id) ?? [];