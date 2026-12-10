import type {
	ITeamSemesterProjectDto,
	IWorkflowTeamProject,
} from '../../../store/workflow/types';

import { pickApplicationKind, pickCaseDescription } from '../../../shared/lib/lib';

const text = (value?: string | null) => value?.trim() ?? '';

export const mapTeamSemesterProjectDto = (
	dto: ITeamSemesterProjectDto
): IWorkflowTeamProject => ({
	id: dto.id,
	title: text(dto.title),
	company: text(dto.company),
	applicationKind: pickApplicationKind(dto),
	caseDescription: text(pickCaseDescription(dto)),
	goal: text(dto.goal),
	barrier: text(dto.barrier),
	existingSolutions: text(dto.existing_solutions),
	context: text(dto.context),
	projectLevel: text(dto.project_level),
	problemHolder: text(dto.problem_holder),
	stakeholders: text(dto.stakeholders),
	recommendedTools: text(dto.recommended_tools),
	experts: text(dto.experts),
	isCompetitiveSelection: Boolean(
		dto.is_competitive_selection ?? dto.isCompetitiveSelection
	),
	isContinuing: Boolean(dto.is_continuing ?? dto.isContinuing),
});

export const displayProjectFieldValue = (value: string) => value || '—';