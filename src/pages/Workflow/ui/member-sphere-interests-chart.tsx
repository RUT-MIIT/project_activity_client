import type { FC } from 'react';
import type { IWorkflowTask, TTaskActivitySphereId } from '../types/tasks';

import { useMemo } from 'react';
import { ResponsiveRadar } from '@nivo/radar';

import { useSelector } from '../../../store/store';
import { selectWorkflowActivityAreas } from '../../../store/workflow/selectors';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';

import {
	buildMemberSphereInvolvement,
	resolveSphereIds,
} from '../lib/member-sphere-from-tasks';

import { TaskActivitySphereIcon } from './task-activity-sphere-icon';

import styles from '../styles/member-sphere-interests-chart.module.scss';

const VALUE_KEY = 'tasks';

/** Смещение только для геометрии радара; в подписях показываем фактическое число задач. */
const CHART_VALUE_OFFSET = 1;

const CHART_PURPLE = '#7C3AED';

/** Совпадает с .chart__radar и margin в ResponsiveRadar */
const CHART_SIZE = 300;
const CHART_MARGIN = 28;
const ICON_SIZE = 28;
const ICON_RING_RADIUS = (CHART_SIZE - CHART_MARGIN * 2) / 2 + 26;

interface IMemberSphereInterestsChartProps {
	memberTasks: IWorkflowTask[];
}

const formatTaskCount = (count: number) => {
	const mod10 = count % 10;
	const mod100 = count % 100;

	if (mod100 >= 11 && mod100 <= 14) {
		return `${count} задач`;
	}

	if (mod10 === 1) {
		return `${count} задача`;
	}

	if (mod10 >= 2 && mod10 <= 4) {
		return `${count} задачи`;
	}

	return `${count} задач`;
};

export const MemberSphereInterestsChart: FC<
	IMemberSphereInterestsChartProps
> = ({ memberTasks }) => {
	useWorkflowReference();

	const areas = useSelector(selectWorkflowActivityAreas);

	const { data, sphereList, ringSphereIds, realTasksBySphereTitle } =
		useMemo(() => {
			const sortedAreas = [...areas].sort((left, right) => left.id - right.id);
			const sphereIds = resolveSphereIds(sortedAreas.map((area) => area.id));
			const { taskCounts } = buildMemberSphereInvolvement(
				memberTasks,
				sphereIds
			);
			const tasksByTitle: Record<string, number> = {};

			const rows = sphereIds.map((sphereId) => {
				const area = sortedAreas.find((item) => item.id === sphereId);
				const title = area?.title ?? `Сфера ${sphereId}`;
				const tasks = taskCounts[sphereId] ?? 0;

				tasksByTitle[title] = tasks;

				return {
					sphere: title,
					[VALUE_KEY]: tasks + CHART_VALUE_OFFSET,
				};
			});

			const list = sphereIds
				.map((sphereId) => {
					const area = sortedAreas.find((item) => item.id === sphereId);
					const tasks = taskCounts[sphereId] ?? 0;

					return {
						sphereId,
						title: area?.title ?? `Сфера ${sphereId}`,
						tasks,
					};
				})
				.sort((left, right) => right.tasks - left.tasks);

			return {
				data: rows,
				sphereList: list,
				ringSphereIds: sphereIds,
				realTasksBySphereTitle: tasksByTitle,
			};
		}, [areas, memberTasks]);

	const realTaskCountForPoint = (sphereTitle: string, chartValue: number) =>
		realTasksBySphereTitle[sphereTitle] ??
		Math.max(0, chartValue - CHART_VALUE_OFFSET);

	const ringIconPositions = useMemo(() => {
		const center = CHART_SIZE / 2;
		const count = ringSphereIds.length;

		if (count === 0) {
			return [];
		}

		return ringSphereIds.map((sphereId, index) => {
			const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
			const x = center + Math.cos(angle) * ICON_RING_RADIUS;
			const y = center + Math.sin(angle) * ICON_RING_RADIUS;

			return { sphereId, left: x - ICON_SIZE / 2, top: y - ICON_SIZE / 2 };
		});
	}, [ringSphereIds]);

	return (
		<div className={styles.chart}>
			<div className={styles.chart__header}>
				<h3 className={styles.chart__title}>Сферы интересов</h3>
				<p className={styles.chart__subtitle}>
					8 сфер деятельности — число назначенных задач по каждой сфере
				</p>
			</div>
			<div className={styles.chart__content}>
				<div className={styles.chart__radar}>
					<ResponsiveRadar
						data={data}
						keys={[VALUE_KEY]}
						indexBy='sphere'
						colors={[CHART_PURPLE]}
						fillOpacity={0.35}
						borderWidth={2}
						borderColor={CHART_PURPLE}
						margin={{ top: 28, right: 28, bottom: 28, left: 28 }}
						gridLabel={() => null}
						enableDotLabel={false}
						isInteractive
						sliceTooltip={({ index, data: slice }) => {
							const sphereTitle = String(index);
							const chartValue = slice[0]?.value ?? CHART_VALUE_OFFSET;
							const tasks = realTaskCountForPoint(sphereTitle, chartValue);

							return (
								<div className={styles.tooltip}>
									<div className={styles.tooltip__title}>{sphereTitle}</div>
									<div className={styles.tooltip__count}>
										{formatTaskCount(tasks)}
									</div>
								</div>
							);
						}}
						dotSize={10}
						dotColor={{ theme: 'background' }}
						dotBorderWidth={2}
						dotBorderColor={CHART_PURPLE}
						blendMode='normal'
					/>
					<div className={styles.chart__sphereIcons} aria-hidden>
						{ringIconPositions.map(({ sphereId, left, top }) => (
							<span
								key={sphereId}
								className={styles.chart__sphereIcon}
								style={{ left, top }}>
								<TaskActivitySphereIcon
									sphereId={sphereId as TTaskActivitySphereId}
									size='small'
									withTitle={false}
								/>
							</span>
						))}
					</div>
				</div>
				<div className={styles.chart__aside}>
					<ul className={styles.chart__list}>
						{sphereList.map((item) => (
							<li className={styles.listItem} key={item.sphereId}>
								<span className={styles.listItem__tasks}>
									{formatTaskCount(item.tasks)}
								</span>
								<TaskActivitySphereIcon
									sphereId={item.sphereId as TTaskActivitySphereId}
									size='small'
									withTitle={false}
								/>
								<span className={styles.listItem__title}>{item.title}</span>
							</li>
						))}
					</ul>
				</div>
			</div>
		</div>
	);
};
