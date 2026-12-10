import type {
	IWorkflowTeamInfo,
	IWorkflowTeamProject,
} from '../../../store/workflow/types';

export const WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT =
	'Команда ещё не записана на проект. После выбора проекта в разделе «Моя команда» здесь откроется рабочее пространство команды.';

export const isTeamNotEnrolledOnProjectError = (
	message: string | null | undefined
) => {
	if (!message) {
		return false;
	}

	const normalized = message.toLowerCase();

	return (
		normalized.includes('не записана на проект') ||
		normalized.includes('team_semester_id')
	);
};

export const isTeamProjectNotSelectedError = (
	message: string | null | undefined
) => {
	if (!message) {
		return false;
	}

	const normalized = message.toLowerCase();

	return (
		normalized.includes('404') ||
		normalized.includes('не найден') ||
		isTeamNotEnrolledOnProjectError(message)
	);
};

export const isWorkflowAwaitingProjectEnrollment = (
	teamInfo: IWorkflowTeamInfo | null,
	teamProject: IWorkflowTeamProject | null,
	teamProjectError: string | null
) => {
	if (teamInfo && !teamInfo.hasProject) {
		return true;
	}

	if (teamProject) {
		return false;
	}

	return isTeamProjectNotSelectedError(teamProjectError);
};