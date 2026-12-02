import type { IWorkflowTask, TTaskActivitySphereId } from '../types/tasks';

const DEFAULT_SPHERE_IDS: TTaskActivitySphereId[] = [1, 2, 3, 4, 5, 6, 7, 8];

/** Всегда 8 осей радара (1–8); подписи берём из API по совпадающим id. */
export const resolveSphereIds = (
	_areaIds: number[]
): TTaskActivitySphereId[] => DEFAULT_SPHERE_IDS;

export const buildMemberSphereInvolvement = (
	memberTasks: IWorkflowTask[],
	sphereIds: TTaskActivitySphereId[]
) => {
	const taskCounts: Record<number, number> = {};

	sphereIds.forEach((id) => {
		taskCounts[id] = 0;
	});

	memberTasks
		.filter((task) => task.status !== 'archived')
		.forEach((task) => {
			task.activitySphereIds.forEach((sphereId) => {
				if (taskCounts[sphereId] !== undefined) {
					taskCounts[sphereId] += 1;
				}
			});
		});

	const peak = Math.max(...Object.values(taskCounts), 0);
	const chartValues: Record<number, number> = {};

	sphereIds.forEach((id) => {
		chartValues[id] =
			peak === 0 ? 0 : Math.round((taskCounts[id] / peak) * 100);
	});

	return { taskCounts, chartValues, peak };
};