import type { FC } from 'react';

import type { IUser } from '../../../store/user/types';
import type { IEmployeeProjectSupportFormValues } from '../lib/types';
import { ExpertCard } from './expert-card';

interface IExpertPreviewCardProps {
	user: IUser | null;
	values: IEmployeeProjectSupportFormValues;
}

const formatUserFullName = (user: IUser | null) => {
	if (!user) {
		return '—';
	}

	return [user.last_name, user.first_name, user.middle_name]
		.filter(Boolean)
		.join(' ');
};

const formatDepartment = (user: IUser | null) => {
	if (!user?.department) {
		return 'Подразделение не указано';
	}

	return user.department.short_name || user.department.name;
};

export const ExpertPreviewCard: FC<IExpertPreviewCardProps> = ({
	user,
	values,
}) => {
	const hasExperience = Boolean(values.experienceDescription.trim());
	const experienceDescription = hasExperience
		? values.experienceDescription.trim()
		: 'Опишите опыт — текст появится здесь по мере заполнения анкеты.';

	return (
		<ExpertCard
			showStatus
			profile={{
				id: user?.id ?? 0,
				fullName: formatUserFullName(user),
				department: formatDepartment(user),
				...values,
				experienceDescription,
			}}
		/>
	);
};