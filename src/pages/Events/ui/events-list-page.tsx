import type { FC } from 'react';

import { Section } from '../../../shared/components/Section';
import { EventsManagement } from './events-management';

export const EventsListPage: FC = () => (
	<Section
		sectionWidth='full'
		sectionTitle={{ text: 'Мероприятия' }}
		sectionDescription='Назначение и управление мероприятиями для групп и команд'
		withHeaderMargin>
		<EventsManagement />
	</Section>
);