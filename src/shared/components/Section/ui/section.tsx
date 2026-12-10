import type { FC } from 'react';
import type { ISectionProps } from '../types/types';

import styles from '../styles/section.module.scss';

export const Section: FC<ISectionProps> = ({
	sectionTitle,
	sectionDescription,
	sectionHeight,
	withHeaderMargin,
	children,
}) => {
	return (
		<section
			className={`${styles.section} ${
				sectionHeight ? styles[`section_height_${sectionHeight}`] : ''
			}`}>
			{sectionTitle && (
				<div
					className={`${styles.header} ${
						withHeaderMargin ? styles.header_mb_20 : ''
					}`}>
					<h2 className={styles.title}>{sectionTitle.text}</h2>
					{sectionDescription && (
						<p className={styles.subtitle}>{sectionDescription}</p>
					)}
				</div>
			)}
			{children}
		</section>
	);
};
