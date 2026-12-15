import type { FC } from 'react';
import type { IMentorTeamDto } from '../../../shared/api/workflow';
import type { Swiper as SwiperInstance } from 'swiper';

import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { ProgressBar } from '../../../shared/components/ProgressBar/ui/progress-bar';
import { buildWorkflowTabPath } from '../../Workflow/lib/routes';

import 'swiper/css';
import 'swiper/css/navigation';

import styles from '../styles/home-mentor-teams.module.scss';

const countLabel = (
	count: number,
	one: string,
	few: string,
	many: string
) => {
	const mod10 = count % 10;
	const mod100 = count % 100;

	if (mod10 === 1 && mod100 !== 11) {
		return `${count} ${one}`;
	}

	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
		return `${count} ${few}`;
	}

	return `${count} ${many}`;
};

interface IHomeMentorTeamsProps {
	teams: IMentorTeamDto[];
}

export const HomeMentorTeams: FC<IHomeMentorTeamsProps> = ({ teams }) => {
	const navigate = useNavigate();
	const prevRef = useRef<HTMLButtonElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	const sortedTeams = useMemo(
		() =>
			[...teams].sort(
				(left, right) =>
					right.tasks_stats.in_review_tasks - left.tasks_stats.in_review_tasks
			),
		[teams]
	);

	if (sortedTeams.length === 0) {
		return null;
	}

	return (
		<section className={styles.block}>
			<div className={styles.head}>
				<h2 className={styles.title}>Команды, где вы наставник</h2>
				<div className={styles.nav}>
					<button
						ref={prevRef}
						type='button'
						className={styles.navBtn}
						aria-label='Предыдущие команды'
					/>
					<button
						ref={nextRef}
						type='button'
						className={`${styles.navBtn} ${styles.navBtn_next}`}
						aria-label='Следующие команды'
					/>
				</div>
			</div>
			<Swiper
				className={styles.slider}
				modules={[Navigation]}
				spaceBetween={12}
				slidesPerView='auto'
				watchOverflow
				navigation={{
					prevEl: prevRef.current,
					nextEl: nextRef.current,
				}}
				onBeforeInit={(swiper: SwiperInstance) => {
					const navigation = swiper.params.navigation;

					if (navigation && typeof navigation !== 'boolean') {
						navigation.prevEl = prevRef.current;
						navigation.nextEl = nextRef.current;
					}
				}}
				onSwiper={(swiper) => {
					const navigation = swiper.params.navigation;

					if (
						!navigation ||
						typeof navigation === 'boolean' ||
						!prevRef.current ||
						!nextRef.current
					) {
						return;
					}

					navigation.prevEl = prevRef.current;
					navigation.nextEl = nextRef.current;
					swiper.navigation.destroy();
					swiper.navigation.init();
					swiper.navigation.update();
				}}>
				{sortedTeams.map((team) => {
					const stats = team.tasks_stats;
					const projectTitle = team.has_project
						? team.project?.title || 'Проект не выбран'
						: 'Проект не выбран';

					return (
						<SwiperSlide className={styles.slide} key={team.id}>
							<button
								type='button'
								className={styles.team}
								onClick={() =>
									navigate(buildWorkflowTabPath(team.id, 'tasks'))
								}>
								<div className={styles.team__row}>
									<p className={styles.team__group}>
										{team.study_group?.name || 'Группа не указана'}
									</p>
									<span
										className={`${styles.review} ${
											stats.in_review_tasks > 0 ? styles.review_active : ''
										}`}>
										{stats.in_review_tasks > 0
											? `${countLabel(
													stats.in_review_tasks,
													'задача',
													'задачи',
													'задач'
											  )} на проверке`
											: 'Нет задач на проверке'}
									</span>
								</div>
								<p className={styles.team__name}>{team.name}</p>
								<p className={styles.team__members}>
									{countLabel(
										team.members.length,
										'участник',
										'участника',
										'участников'
									)}
								</p>
								<p className={styles.team__project}>{projectTitle}</p>
								<div className={styles.team__progress}>
									<ProgressBar
										value={stats.completed_tasks}
										max={stats.total_tasks || 1}
										withInfo
										caption={`Выполнено ${stats.completed_tasks} из ${stats.total_tasks}`}
									/>
								</div>
							</button>
						</SwiperSlide>
					);
				})}
			</Swiper>
		</section>
	);
};
