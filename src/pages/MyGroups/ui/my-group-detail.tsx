import type { FC } from 'react';
import type { ITab } from '../../../shared/components/Tabs/types/types';

import { useEffect } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';

import { Section } from '../../../shared/components/Section';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { Text } from '../../../shared/components/Typography';

import { getMyGroupDetailAction } from '../../../store/mentor/actions';
import { EROLES } from '../../../shared/utils/roles';
import { Notice } from '../../../shared/components/Notice/ui/notice';

import { MyGroupHeader } from './my-group-header';
import { MyGroupStudents } from './my-group-students';
import { MyGroupTeams } from './my-group-teams';
import { MyGroupShowcase } from './my-group-showcase';

export const MyGroupDetail: FC = () => {
	const { groupId } = useParams<{ groupId: string }>();
	const dispatch = useDispatch();
	const userRole = useSelector((state) => state.user.user?.role);

	const { currentGroup, isLoadingGroupDetail } = useSelector(
		(state) => state.mentor
	);

	useEffect(() => {
		if (userRole === EROLES.STUDENT || !groupId) {
			return;
		}

		dispatch(getMyGroupDetailAction(Number(groupId)));
	}, [dispatch, groupId, userRole]);

	if (userRole === EROLES.STUDENT) {
		return (
			<Section
				sectionWidth='full'
				sectionTitle={{ text: 'Мои группы' }}
				sectionDescription='Группы, в которых вы являетесь наставником'>
				<Notice
					type='info'
					title='Раздел недоступен'
					text='«Мои группы» предназначен для наставников и ответственных от института.'
				/>
			</Section>
		);
	}

	if (isLoadingGroupDetail) {
		return <Preloader />;
	}

	if (!currentGroup) {
		return (
			<Section sectionWidth='full' sectionTitle={{ text: 'Группа' }}>
				<Text text='Не удалось загрузить информацию о группе.' color='grey' />
			</Section>
		);
	}

	const tabs: ITab[] = [
		{
			label: 'Студенты',
			path: 'students',
		},
		{
			label: 'Команды',
			path: 'teams',
		},
		{
			label: 'Витрина проектов',
			path: 'showcase',
		},
	];

	return (
		<Routes>
			<Route
				path='tabs'
				element={<MyGroupHeader group={currentGroup} tabs={tabs} />}>
				<Route path='students' element={<MyGroupStudents />} />

				<Route path='teams' element={<MyGroupTeams />} />

				<Route path='showcase' element={<MyGroupShowcase />} />

				<Route index element={<Navigate to='students' replace />} />
			</Route>

			<Route index element={<Navigate to='tabs/students' replace />} />
		</Routes>
	);
};
