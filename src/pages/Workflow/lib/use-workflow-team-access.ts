import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getMentorTeams } from '../../../shared/api/workflow';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';
import { EROLES } from '../../../shared/utils/roles';
import { EMAINROUTES } from '../../../shared/utils/routes';
import { useDispatch, useSelector } from '../../../store/store';
import { getMyGroupAction } from '../../../store/student/actions';
import { getUser } from '../../../store/user/reducer';

import { isWorkflowStaffUser } from './task-permissions';
import { resolveWorkflowTeamAccess } from './team-access';

export const useWorkflowTeamAccess = (routeTeamSemesterId: number | null) => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { showToast } = useToast();
	const deniedRedirectedRef = useRef(false);
	const user = useSelector(getUser);
	const group = useSelector((state) => state.student.group);
	const [studentGroupReady, setStudentGroupReady] = useState(false);
	const [mentorTeamIds, setMentorTeamIds] = useState<number[] | null>(null);
	const isStudent = user?.role === EROLES.STUDENT;
	const isStaff = isWorkflowStaffUser(user);
	const access = resolveWorkflowTeamAccess({
		user,
		routeTeamSemesterId,
		studentGroupReady: studentGroupReady || Boolean(group),
		group,
		mentorTeamIds,
	});

	useEffect(() => {
		if (!isStudent) {
			return;
		}

		let cancelled = false;

		dispatch(getMyGroupAction()).finally(() => {
			if (!cancelled) {
				setStudentGroupReady(true);
			}
		});

		return () => {
			cancelled = true;
		};
	}, [dispatch, isStudent]);

	useEffect(() => {
		if (!user || isStudent || isStaff) {
			return;
		}

		let cancelled = false;

		getMentorTeams()
			.then((teams) => {
				if (!cancelled) {
					setMentorTeamIds(teams.map((team) => team.id));
				}
			})
			.catch(() => {
				if (!cancelled) {
					setMentorTeamIds([]);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [isStaff, isStudent, user]);

	useEffect(() => {
		if (access !== 'denied' || deniedRedirectedRef.current) {
			return;
		}

		deniedRedirectedRef.current = true;
		showToast({
			title: 'Нет доступа к команде',
			text: 'Открыть можно только свою команду или команду, которую вы ведёте.',
			type: 'warning',
		});
		navigate(`/${EMAINROUTES.HOME}`, { replace: true });
	}, [access, navigate, showToast]);

	return {
		access,
		canLoadTeam: access === 'allowed' && Boolean(routeTeamSemesterId),
	};
};
