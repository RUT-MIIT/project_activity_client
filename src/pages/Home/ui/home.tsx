import type { FC } from 'react';
import type {
	IMentorTeamDto,
	IStudentWorkflowSummaryDto,
} from '../../../shared/api/workflow';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from '../../../store/store';

import {
	getMentorTeams,
	getStudentWorkflowSummary,
} from '../../../shared/api/workflow';
import { getTeamSemesterProject } from '../../../shared/api/teams';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { Button } from '../../../shared/components/Button/ui/button';
import { HomePerson } from './home-person';
import { HomeStats } from './home-stats';
import { HomePlan } from './home-plan';
import { HomeProject } from './home-project';
import { HomeTeam } from './home-team';
import { HomeMentorTeams } from './home-mentor-teams';
import { HomeStudentWorkflow } from './home-student-workflow';

import { getUser } from '../../../store/user/reducer';
import { getMyDivisionStatsAction } from '../../../store/structure/actions';
import { getMyGroupAction } from '../../../store/student/actions';

import { EMAINROUTES } from '../../../shared/utils/routes';
import { EROLES } from '../../../shared/utils/roles';
import { buildWorkflowTabPath } from '../../Workflow/lib/routes';

import styles from '../styles/home.module.scss';

export const Home: FC = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { currentSemester, isLoadingSemesters } = useSelector(
		(state) => state.structure
	);
	const user = useSelector(getUser);
	const group = useSelector((state) => state.student.group);
	const isStudent = user?.role === EROLES.STUDENT;
	const [mentorTeams, setMentorTeams] = useState<IMentorTeamDto[]>([]);
	const [studentSummary, setStudentSummary] =
		useState<IStudentWorkflowSummaryDto | null>(null);
	const [projectCompany, setProjectCompany] = useState('');
	const [contentReady, setContentReady] = useState(false);

	const openMyGroups = () => {
		navigate(`/${EMAINROUTES.MY_GROUPS}`, {
			replace: true,
		});
	};

	const openShowCase = () => {
		navigate(`/${EMAINROUTES.SHOWCASE}`, {
			replace: true,
		});
	};

	const openMyTeam = () => {
		navigate(`/${EMAINROUTES.TEAM}`, {
			replace: true,
		});
	};

	const openTeamWorkflow = (teamSemesterId: number) => {
		navigate(buildWorkflowTabPath(teamSemesterId, 'overview'));
	};

	useEffect(() => {
		if (!user?.role || (!isStudent && isLoadingSemesters)) {
			return;
		}

		let cancelled = false;
		setContentReady(false);

		const load = async () => {
			if (isStudent) {
				await Promise.all([
					dispatch(getMyGroupAction()),
					getStudentWorkflowSummary()
						.then(async (summary) => {
							if (cancelled) {
								return;
							}

							setStudentSummary(summary);

							if (!summary.team?.has_project || !summary.team.id) {
								setProjectCompany('');
								return;
							}

							try {
								const project = await getTeamSemesterProject(summary.team.id);
								if (!cancelled) {
									setProjectCompany(project.company?.trim() || '');
								}
							} catch {
								if (!cancelled) {
									setProjectCompany('');
								}
							}
						})
						.catch(() => {
							if (!cancelled) {
								setStudentSummary(null);
								setProjectCompany('');
							}
						}),
				]);
			} else {
				const jobs: Promise<unknown>[] = [
					getMentorTeams()
						.then((list) => {
							if (!cancelled) {
								setMentorTeams(list);
							}
						})
						.catch(() => {
							if (!cancelled) {
								setMentorTeams([]);
							}
						}),
				];

				if (currentSemester) {
					jobs.push(dispatch(getMyDivisionStatsAction(currentSemester.id)));
				}

				await Promise.all(jobs);
			}

			if (!cancelled) {
				setContentReady(true);
			}
		};

		void load();

		return () => {
			cancelled = true;
		};
	}, [currentSemester, dispatch, isLoadingSemesters, isStudent, user?.role]);

	if (!user) {
		return null;
	}

	const summaryTeam = studentSummary?.team ?? null;
	const myTeam = group?.my_team ?? null;
	const hasTeam = Boolean(summaryTeam || myTeam);
	const hasProject = Boolean(
		(summaryTeam?.has_project && summaryTeam.project) ||
			(myTeam?.has_project && myTeam.project)
	);
	const teamSemesterId =
		summaryTeam?.id ?? myTeam?.team_semester_id ?? myTeam?.id ?? null;
	const showStudentWorkflow = hasProject;

	if (!contentReady) {
		return (
			<div className={styles.loader}>
				<Preloader />
			</div>
		);
	}

	return (
			<div className={styles.home}>
				<div className={styles.header}>
					<div className={styles.header__info}>
						<h1 className={styles.header__title}>
							Добро пожаловать, {user.last_name} {user.first_name}
						</h1>
						<p className={styles.header__subtitle}>
							Вот что актуально на сегодня
						</p>
					</div>
					{user.role === EROLES.STUDENT ? (
						!hasTeam ? (
							<Button
								text='Моя команда'
								color='white'
								onClick={openMyTeam}
							/>
						) : !hasProject ? (
							<Button
								text='Витрина проектов'
								color='white'
								onClick={openShowCase}
							/>
						) : (
							<Button
								text='Работа в команде'
								color='white'
								onClick={() => {
									if (teamSemesterId) {
										openTeamWorkflow(teamSemesterId);
									}
								}}
							/>
						)
					) : (
						<Button text='Мои группы' color='white' onClick={openMyGroups} />
					)}
				</div>
				<div className={styles.container}>
					<div
						className={
							isStudent ? styles.row_student : styles.row
						}>
						<HomePerson />

						{isStudent ? (
							showStudentWorkflow && studentSummary ? (
								<div className={styles.studentColumn}>
									<HomeStudentWorkflow
										summary={studentSummary}
										projectCompany={projectCompany}
									/>
									<HomeTeam />
								</div>
							) : (
								<div className={styles.studentColumn}>
									<HomeProject />
									<HomeTeam />
								</div>
							)
						) : (
							<>
								<HomeStats />
								<HomePlan />
							</>
						)}
					</div>
					{!isStudent && <HomeMentorTeams teams={mentorTeams} />}
				</div>
			</div>
	);
};
