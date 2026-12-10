import type { FC } from 'react';

import { TeamAvatar } from '../../../shared/components/Avatar/ui/team-avatar';

import { workflowTeamTasksRoleSections } from '../lib/task-board-hints';

import styles from '../styles/tasks.module.scss';

export const WorkflowTeamTasksRoleGuide: FC = () => {
	return (
		<ul className={styles.summary__roles}>
			{workflowTeamTasksRoleSections.map((section) => (
				<li className={styles.summary__roleCard} key={section.role}>
					<div className={styles.summary__roleAvatar}>
						<TeamAvatar
							firstName={section.avatarFirstName}
							lastName={section.avatarLastName}
							memberRole={section.role}
							size='small'
						/>
					</div>
					<div className={styles.summary__roleBody}>
						<p className={styles.summary__roleTitle}>{section.title}</p>
						<ul className={styles.summary__roleItems}>
							{section.items.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					</div>
				</li>
			))}
		</ul>
	);
};