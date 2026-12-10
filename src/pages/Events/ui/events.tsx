import type { FC } from 'react';

import { Navigate, Route, Routes } from 'react-router-dom';
import { EMAINROUTES } from '../../../shared/utils/routes';

import { EventsListPage } from './events-list-page';
import { EventsCreatePage } from './events-create-page';

export const Events: FC = () => (
	<Routes>
		<Route index element={<EventsListPage />} />
		<Route path='create' element={<EventsCreatePage />} />
		<Route path='*' element={<Navigate to={`/${EMAINROUTES.EVENTS}`} replace />} />
	</Routes>
);