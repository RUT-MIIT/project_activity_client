import type { FC } from 'react';

import { Section } from '../../../shared/components/Section';
import { EventsCreateForm } from './events-create-form';

export const EventsCreatePage: FC = () => (
	<Section
		sectionWidth='full'
		sectionTitle={{ text: 'Новое мероприятие' }}
		sectionDescription='Назначение мероприятия учебным группам или командам в текущем семестре'
		withHeaderMargin>
		<EventsCreateForm />
	</Section>
);