import type { FC } from 'react';

import type { TTaskActivitySphereId } from '../../Workflow/types/tasks';
import { TaskActivitySphereIcon } from '../../Workflow/ui/task-activity-sphere-icon';
import { useSelector } from '../../../store/store';
import { selectWorkflowExpertiseAreaCards } from '../../../store/workflow/selectors';
import { useWorkflowReference } from '../../../store/workflow/use-workflow-reference';

import styles from '../styles/employee-project-support.module.scss';

interface IExpertiseAreaPickerProps {
	selectedIds: TTaskActivitySphereId[];
	onChange: (ids: TTaskActivitySphereId[]) => void;
}

export const ExpertiseAreaPicker: FC<IExpertiseAreaPickerProps> = ({
	selectedIds,
	onChange,
}) => {
	useWorkflowReference();
	const expertiseAreaCards = useSelector(selectWorkflowExpertiseAreaCards);

	const toggle = (id: TTaskActivitySphereId) => {
		if (selectedIds.includes(id)) {
			onChange(selectedIds.filter((item) => item !== id));
			return;
		}

		onChange([...selectedIds, id]);
	};

	return (
		<div className={styles.expertiseGrid} role='group' aria-label='Области экспертизы'>
			{expertiseAreaCards.map((sphere) => {
				const isSelected = selectedIds.includes(sphere.id);

				return (
					<button
						key={sphere.id}
						type='button'
						className={`${styles.expertiseCard} ${
							isSelected ? styles.expertiseCard_selected : ''
						}`}
						aria-pressed={isSelected}
						onClick={() => toggle(sphere.id)}>
						<TaskActivitySphereIcon
							sphereId={sphere.id}
							className={styles.expertiseCard__sphereIcon}
						/>
						<span className={styles.expertiseCard__body}>
							<span className={styles.expertiseCard__title}>{sphere.title}</span>
							<span className={styles.expertiseCard__description}>
								{sphere.description}
							</span>
						</span>
						{isSelected && (
							<span className={styles.expertiseCard__check} aria-hidden>
								✓
							</span>
						)}
					</button>
				);
			})}
		</div>
	);
};