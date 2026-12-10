import type { FC } from 'react';

import { useEffect, useLayoutEffect, useMemo } from 'react';
import {
	Navigate,
	Route,
	Routes,
	useParams,
} from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';

import { Section } from '../../../shared/components/Section';
import { Tabs } from '../../../shared/components/Tabs/ui/tabs';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { EROLES } from '../../../shared/utils/roles';
import { EMAINROUTES } from '../../../shared/utils/routes';
import { getMyGroupAction } from '../../../store/student/actions';
import {
	getWorkflowTeamInfoAction,
	getWorkflowTeamProjectAction,
	setWorkflowTeamSemesterId,
} from '../../../store/workflow/actions';
import {
	selectWorkflowTeamInfo,
	selectWorkflowTeamInfoLoaded,
	selectWorkflowTeamProject,
	selectWorkflowTeamProjectError,
	selectWorkflowTeamProjectLoaded,
} from '../../../store/workflow/selectors';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import {
	isWorkflowAwaitingProjectEnrollment,
	WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT,
} from '../lib/team-project-enrollment';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';
import { workflowTabs } from '../lib/helpers';
import {
	buildWorkflowTabPath,
	parseWorkflowTeamSemesterIdParam,
	WORKFLOW_DEFAULT_TAB,
} from '../lib/routes';

import { WorkflowOverview } from './workflow-overview';
import { WorkflowProjectInfo } from './workflow-project-info';
import { WorkflowTasks } from './workflow-tasks';
import { WorkflowBoard } from './workflow-board';
import { WorkflowEvents } from './workflow-events';
import { WorkflowMaterials } from './workflow-materials';
import { WorkflowLegacyRedirect } from './workflow-legacy-redirect';

import styles from '../styles/workflow.module.scss';

const WorkflowTeamScope: FC = () => {
	const dispatch = useDispatch();
	const { teamSemesterId: teamSemesterIdParam } = useParams();
	const routeTeamSemesterId = parseWorkflowTeamSemesterIdParam(
		teamSemesterIdParam
	);
	const storeTeamSemesterId = useSelector(
		(state) => state.workflow.teamSemesterId
	);
	const userRole = useSelector((state) => state.user.user?.role);
	const teamInfo = useSelector(selectWorkflowTeamInfo);
	const teamInfoLoaded = useSelector(selectWorkflowTeamInfoLoaded);
	const teamProject = useSelector(selectWorkflowTeamProject);
	const teamProjectError = useSelector(selectWorkflowTeamProjectError);
	const teamProjectLoaded = useSelector(selectWorkflowTeamProjectLoaded);

	useWorkflowReference();

	const activeTeamSemesterId = routeTeamSemesterId ?? storeTeamSemesterId;
	const isWorkflowBootstrapReady =
		Boolean(activeTeamSemesterId) && teamInfoLoaded && teamProjectLoaded;
	const isAwaitingProjectEnrollment =
		isWorkflowBootstrapReady &&
		isWorkflowAwaitingProjectEnrollment(teamInfo, teamProject, teamProjectError);

	const tabs = useMemo(() => {
		if (!routeTeamSemesterId) {
			return workflowTabs;
		}

		return workflowTabs.map((tab) => ({
			...tab,
			path: buildWorkflowTabPath(routeTeamSemesterId, tab.path),
		}));
	}, [routeTeamSemesterId]);

	useLayoutEffect(() => {
		if (routeTeamSemesterId) {
			dispatch(setWorkflowTeamSemesterId(routeTeamSemesterId));
		}
	}, [dispatch, routeTeamSemesterId]);

	useEffect(() => {
		if (userRole === EROLES.STUDENT) {
			dispatch(getMyGroupAction());
		}
	}, [dispatch, userRole]);

	useEffect(() => {
		if (!activeTeamSemesterId) {
			return;
		}

		dispatch(getWorkflowTeamInfoAction());
		dispatch(getWorkflowTeamProjectAction());
	}, [dispatch, activeTeamSemesterId]);

	if (!routeTeamSemesterId) {
		return (
			<Navigate
				to={`/${EMAINROUTES.WORKFLOW}`}
				replace
			/>
		);
	}

	return (
		<Section
			sectionWidth='full'
			sectionHeight='page'
			sectionTitle={{ text: 'Работа с проектом' }}
			sectionDescription='Пространство команды для работы над выбранным проектом'
			withHeaderMargin>
			{!isWorkflowBootstrapReady ? (
				<div className={styles.bootstrapLoader}>
					<Preloader />
				</div>
			) : isAwaitingProjectEnrollment ? (
				<Notice
					type='info'
					title='Проект не выбран'
					text={WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT}
				/>
			) : (
				<div className={styles.shell}>
					<div className={styles.header}>
						<Tabs tabs={tabs} />
					</div>

					<div className={styles.content}>
						<div className={styles.contentOutlet}>
							<Routes>
								<Route path='overview' element={<WorkflowOverview />} />
								<Route path='info' element={<WorkflowProjectInfo />} />
								<Route path='tasks' element={<WorkflowTasks />} />
								<Route path='board' element={<WorkflowBoard />} />
								<Route path='events' element={<WorkflowEvents />} />
								<Route path='materials' element={<WorkflowMaterials />} />
								<Route
									path=''
									element={
										<Navigate
											to={WORKFLOW_DEFAULT_TAB}
											replace
										/>
									}
								/>
								<Route
									path='*'
									element={
										<Navigate
											to={WORKFLOW_DEFAULT_TAB}
											replace
										/>
									}
								/>
							</Routes>
						</div>
					</div>
				</div>
			)}
		</Section>
	);
};

export const Workflow: FC = () => {
	return (
		<Routes>
			<Route path=':teamSemesterId/*' element={<WorkflowTeamScope />} />
			<Route path='*' element={<WorkflowLegacyRedirect />} />
		</Routes>
	);
};