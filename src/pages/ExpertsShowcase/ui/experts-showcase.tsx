import type { FC } from 'react';

import { useMemo, useState } from 'react';

import { Section } from '../../../shared/components/Section';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { MultiSelect } from '../../../shared/components/Select/ui/multi-select';
import { Select } from '../../../shared/components/Select/ui/select';
import { useSelector } from '../../../store/store';
import { selectWorkflowActivitySphereOptions } from '../../../store/workflow/selectors';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';
import {
	interactionFormatOptions,
	studentHelpTypeOptions,
} from '../../EmployeeProjectSupport/lib/constants';
import type { TStudentHelpTypeId } from '../../EmployeeProjectSupport/lib/constants';
import { ExpertCard } from '../../EmployeeProjectSupport/ui/expert-card';
import type { TTaskActivitySphereId } from '../../Workflow/types/tasks';
import { mockExpertsShowcase } from '../lib/mock-experts';

import styles from '../styles/experts-showcase.module.scss';

export const ExpertsShowcase: FC = () => {
	useWorkflowReference();
	const expertiseAreaOptions = useSelector(selectWorkflowActivitySphereOptions);

	const [selectedSphereIds, setSelectedSphereIds] = useState<
		TTaskActivitySphereId[]
	>([]);
	const [selectedHelpTypeIds, setSelectedHelpTypeIds] = useState<
		TStudentHelpTypeId[]
	>([]);
	const [selectedFormat, setSelectedFormat] = useState<
		(typeof interactionFormatOptions)[number] | null
	>(null);

	const publishedExperts = useMemo(
		() => mockExpertsShowcase.filter((expert) => expert.readyToConsult),
		[]
	);

	const filteredExperts = useMemo(() => {
		return publishedExperts.filter((expert) => {
			const matchesSphere =
				selectedSphereIds.length === 0 ||
				selectedSphereIds.some((sphereId) =>
					expert.expertiseAreaIds.includes(sphereId)
				);

			const matchesHelp =
				selectedHelpTypeIds.length === 0 ||
				selectedHelpTypeIds.some((helpId) =>
					expert.helpTypeIds.includes(helpId)
				);

			const matchesFormat =
				!selectedFormat ||
				expert.interactionFormatIds.includes(selectedFormat.id);

			return matchesSphere && matchesHelp && matchesFormat;
		});
	}, [
		publishedExperts,
		selectedFormat,
		selectedHelpTypeIds,
		selectedSphereIds,
	]);

	return (
		<Section
			sectionWidth='full'
			sectionTitle={{ text: 'Витрина экспертов' }}
			sectionDescription='Сотрудники и наставники, готовые консультировать студенческие команды по проектной деятельности.'>
			<div className={styles.page}>
				<Notice
					type='info'
					title='Тестовые данные'
					text='Список экспертов пока собран из моков. После подключения API здесь появятся опубликованные карточки из анкет.'
				/>

				<div className={styles.filters}>
					<div className={styles.filters__field}>
						<p className={styles.filters__label}>Сферы деятельности</p>
						<MultiSelect
							options={[...expertiseAreaOptions]}
							selectedOptions={expertiseAreaOptions.filter((option) =>
								selectedSphereIds.includes(option.id)
							)}
							onChange={(selected) =>
								setSelectedSphereIds(selected.map((item) => item.id))
							}
							placeholder='Все сферы'
							listHeight='240'
						/>
					</div>
					<div className={styles.filters__field}>
						<p className={styles.filters__label}>Вид помощи</p>
						<MultiSelect
							options={[...studentHelpTypeOptions]}
							selectedOptions={studentHelpTypeOptions.filter((option) =>
								selectedHelpTypeIds.includes(option.id)
							)}
							onChange={(selected) =>
								setSelectedHelpTypeIds(selected.map((item) => item.id))
							}
							placeholder='Все виды помощи'
							listHeight='200'
						/>
					</div>
					<div className={styles.filters__field}>
						<p className={styles.filters__label}>Формат взаимодействия</p>
						<Select
							options={[...interactionFormatOptions]}
							currentOption={selectedFormat}
							onChooseOption={setSelectedFormat}
							placeholder='Все форматы'
							withClear
							width='full'
						/>
					</div>
				</div>

				{filteredExperts.length === 0 ? (
					<Notice
						type='warning'
						title='Эксперты не найдены'
						text='Попробуйте изменить или сбросить фильтры по сферам, видам помощи и формату взаимодействия.'
					/>
				) : (
					<div className={styles.grid}>
						{filteredExperts.map((expert) => (
							<ExpertCard key={expert.id} profile={expert} />
						))}
					</div>
				)}
			</div>
		</Section>
	);
};