import {
	interactionFormatOptions,
	studentHelpTypeOptions,
} from './constants';
import {
	emptyEmployeeProjectSupportForm,
	type IEmployeeProjectSupportFormValues,
} from './types';

const VALID_HELP_TYPE_IDS = new Set(
	studentHelpTypeOptions.map((item) => item.id)
);

const VALID_INTERACTION_FORMAT_IDS = new Set(
	interactionFormatOptions.map((item) => item.id)
);

export const normalizeEmployeeProjectSupportForm = (
	values: Partial<IEmployeeProjectSupportFormValues> | null | undefined
): IEmployeeProjectSupportFormValues => {
	const defaults = emptyEmployeeProjectSupportForm();

	if (!values) {
		return defaults;
	}

	return {
		position:
			typeof values.position === 'string' ? values.position : defaults.position,
		experienceDescription:
			typeof values.experienceDescription === 'string'
				? values.experienceDescription
				: defaults.experienceDescription,
		contacts:
			typeof values.contacts === 'string' ? values.contacts : defaults.contacts,
		readyToConsult:
			typeof values.readyToConsult === 'boolean'
				? values.readyToConsult
				: defaults.readyToConsult,
		expertiseAreaIds: Array.isArray(values.expertiseAreaIds)
			? values.expertiseAreaIds
			: defaults.expertiseAreaIds,
		helpTypeIds: Array.isArray(values.helpTypeIds)
			? values.helpTypeIds.filter((id) => VALID_HELP_TYPE_IDS.has(id))
			: defaults.helpTypeIds,
		interactionFormatIds: Array.isArray(values.interactionFormatIds)
			? values.interactionFormatIds.filter((id) =>
					VALID_INTERACTION_FORMAT_IDS.has(id)
				)
			: defaults.interactionFormatIds,
	};
};