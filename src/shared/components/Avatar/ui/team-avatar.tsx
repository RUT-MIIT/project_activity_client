import type { FC } from 'react';

import styles from '../styles/team-avatar.module.scss';

interface ITeamAvatarProps {
	firstName: string;
	lastName: string;
	memberRole: 'leader' | 'mentor' | 'member';
	size?: 'default' | 'small';
}

export const TeamAvatar: FC<ITeamAvatarProps> = ({
	firstName,
	lastName,
	memberRole,
	size = 'default',
}) => {
	const sizeClass = size === 'small' ? styles.img_small : '';

	if (memberRole === 'leader') {
		return (
			<div className={`${styles.img} ${sizeClass} ${styles.img_captain}`} />
		);
	}

	if (memberRole === 'mentor') {
		return (
			<div className={`${styles.img} ${sizeClass} ${styles.img_mentor}`} />
		);
	}

	return (
		<div className={`${styles.img} ${sizeClass}`}>
			{firstName.slice(0, 1)}
			{lastName.slice(0, 1)}
		</div>
	);
};
