import type { IEmployeeProjectSupportFormValues } from './types';

export interface IExpertCardProfile extends IEmployeeProjectSupportFormValues {
	id: number;
	fullName: string;
	department: string;
}