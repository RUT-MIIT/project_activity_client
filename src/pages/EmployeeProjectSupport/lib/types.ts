import type { TInteractionFormatId, TStudentHelpTypeId } from './constants';
import type { TTaskActivitySphereId } from '../../Workflow/types/tasks';

export interface IEmployeeProjectSupportFormValues {
	position: string;
	expertiseAreaIds: TTaskActivitySphereId[];
	experienceDescription: string;
	helpTypeIds: TStudentHelpTypeId[];
	interactionFormatIds: TInteractionFormatId[];
	contacts: string;
	readyToConsult: boolean;
}

export const emptyEmployeeProjectSupportForm =
	(): IEmployeeProjectSupportFormValues => ({
		position: '',
		expertiseAreaIds: [],
		experienceDescription: '',
		helpTypeIds: [],
		interactionFormatIds: [],
		contacts: '',
		readyToConsult: false,
	});