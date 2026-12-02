import type { TTaskActivitySphereId } from '../types/tasks';

/** Вес интереса по сферам (0–100), сумма по участнику ≈ 100 */
export type TMemberSphereInterests = Partial<
	Record<TTaskActivitySphereId, number>
>;

/** Мок до появления API профиля участника */
export const mockMemberSphereInterests: Record<number, TMemberSphereInterests> = {
	1: {
		1: 22,
		3: 24,
		4: 14,
		6: 12,
		8: 28,
	},
	2: {
		2: 28,
		3: 22,
		5: 18,
		6: 32,
	},
	3: {
		3: 35,
		4: 28,
		7: 37,
	},
};

export const getMockMemberSphereInterests = (memberId: number) =>
	mockMemberSphereInterests[memberId] ?? {};