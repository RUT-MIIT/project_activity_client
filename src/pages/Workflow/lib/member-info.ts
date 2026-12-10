import type {
	IWorkflowMemberInfo,
	IWorkflowMemberInfoDto,
	IWorkflowTeamMemberDto,
	IWorkflowTeamInfoMember,
} from '../../../store/workflow/types';

import { mapDashboardTaskToWorkflowTask } from '../../../store/workflow/lib';
import { mapTeamArtifactDto } from './task-artifacts';

const mapWorkflowTeamMemberDto = (
	dto: IWorkflowTeamMemberDto
): IWorkflowTeamInfoMember => ({
	id: dto.id,
	fullName: dto.full_name,
	firstName: dto.first_name,
	lastName: dto.last_name,
	middleName: dto.middle_name,
	role: dto.role,
	studyGroup: dto.study_group,
});

export const mapWorkflowMemberInfoDto = (
	dto: IWorkflowMemberInfoDto
): IWorkflowMemberInfo => ({
	teamSemesterId: dto.team_semester_id,
	member: mapWorkflowTeamMemberDto(dto.member),
	progress: dto.progress,
	tasks: dto.tasks.map(mapDashboardTaskToWorkflowTask),
	artifactsTotal: dto.artifacts_total,
	artifacts: dto.artifacts.map(mapTeamArtifactDto),
	commentsTotal: dto.comments_total,
});