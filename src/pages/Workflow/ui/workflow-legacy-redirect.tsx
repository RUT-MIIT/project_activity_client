import type { FC } from 'react';

import { useEffect } from 'react';
import {
	Navigate,
	useLocation,
	useSearchParams,
} from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';

import { Section } from '../../../shared/components/Section';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { EROLES } from '../../../shared/utils/roles';
import { EMAINROUTES } from '../../../shared/utils/routes';
import { getMyGroupAction } from '../../../store/student/actions';
import type { IGroup } from '../../../store/student/types';

import {
	buildWorkflowTabPath,
	WORKFLOW_DEFAULT_TAB,
} from '../lib/routes';

const readLegacyTab = (pathname: string) => {
	const prefix = `/${EMAINROUTES.WORKFLOW}/`;
	if (!pathname.startsWith(prefix)) {
		return WORKFLOW_DEFAULT_TAB;
	}

	const rest = pathname.slice(prefix.length).replace(/^\//, '');
	if (!rest) {
		return WORKFLOW_DEFAULT_TAB;
	}

	const [firstSegment] = rest.split('/');

	return firstSegment || WORKFLOW_DEFAULT_TAB;
};

const pickStudentTeamSemesterId = (group: IGroup | null | undefined) => {
	const myTeam = group?.my_team;

	return myTeam?.team_semester_id ?? myTeam?.id ?? null;
};

export const WorkflowLegacyRedirect: FC = () => {
	const dispatch = useDispatch();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const userRole = useSelector((state) => state.user.user?.role);
	const group = useSelector((state) => state.student.group);
	const isStudentGroupLoading = useSelector(
		(state) => state.student.isLoadingGroup
	);

	const queryTeamSemesterId = Number(
		searchParams.get('team_semester_id')
	);
	const legacyTab = readLegacyTab(location.pathname);
	const studentTeamSemesterId = pickStudentTeamSemesterId(group);

	useEffect(() => {
		if (userRole === EROLES.STUDENT && !group && !isStudentGroupLoading) {
			void dispatch(getMyGroupAction());
		}
	}, [dispatch, group, isStudentGroupLoading, userRole]);

	if (
		Number.isFinite(queryTeamSemesterId) &&
		queryTeamSemesterId > 0
	) {
		return (
			<Navigate
				to={buildWorkflowTabPath(queryTeamSemesterId, legacyTab)}
				replace
			/>
		);
	}

	if (userRole === EROLES.STUDENT) {
		if (studentTeamSemesterId) {
			return (
				<Navigate
					to={buildWorkflowTabPath(studentTeamSemesterId, legacyTab)}
					replace
				/>
			);
		}

		if (isStudentGroupLoading || !group) {
			return (
				<div style={{ padding: 24 }}>
					<Preloader />
				</div>
			);
		}

		return (
			<Section
				sectionWidth='full'
				sectionTitle={{ text: 'Работа с проектом' }}
				sectionDescription='Пространство команды для работы над выбранным проектом'
				withHeaderMargin>
				<Notice
					type='info'
					title='Команда пока не готова к работе'
					text='Чтобы начать работу в команде, сформируйте команду и выберите проект в разделе «Моя команда».'
				/>
			</Section>
		);
	}

	if (userRole === 'mentor') {
		return <Navigate to={`/${EMAINROUTES.MY_GROUPS}`} replace />;
	}

	if (studentTeamSemesterId) {
		return (
			<Navigate
				to={buildWorkflowTabPath(studentTeamSemesterId, legacyTab)}
				replace
			/>
		);
	}

	return <Navigate to={`/${EMAINROUTES.HOME}`} replace />;
};