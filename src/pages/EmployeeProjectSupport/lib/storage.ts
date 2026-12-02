import { normalizeEmployeeProjectSupportForm } from './normalize';
import type { IEmployeeProjectSupportFormValues } from './types';

const STORAGE_PREFIX = 'employee-project-support';

const getStorageKey = (userId: number) => `${STORAGE_PREFIX}:${userId}`;

export const loadEmployeeProjectSupportForm = (
	userId: number
): IEmployeeProjectSupportFormValues | null => {
	try {
		const raw = localStorage.getItem(getStorageKey(userId));

		if (!raw) {
			return null;
		}

		return normalizeEmployeeProjectSupportForm(
			JSON.parse(raw) as Partial<IEmployeeProjectSupportFormValues>
		);
	} catch {
		return null;
	}
};

export const saveEmployeeProjectSupportForm = (
	userId: number,
	values: IEmployeeProjectSupportFormValues
) => {
	localStorage.setItem(getStorageKey(userId), JSON.stringify(values));
};