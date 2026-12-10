import { combineSlices } from '@reduxjs/toolkit';
import { userSlice } from './user/reducer';
import { catalogSlice } from './catalog/reducer';
import { applicationSlice } from './application/reducer';
import { coordinationSlice } from './coordination/reducer';
import { structureSlice } from './structure/reducer';
import { historySlice } from './history/reducer';
import { trackSlice } from './track/reducer';
import { controlSlice } from './control/reducer';
import { statsSlice } from './stats/reducer';
import { studentSlice } from './student/reducer';
import { controlGroupSlice } from './controlGroup/reducer';
import { mentorSlice } from './mentor/reducer';
import { dashboardSlice } from './dashboard/reducer';
import { workflowSlice } from './workflow/reducer';
import { workflowEventsSlice } from './workflow-events/reducer';

export const rootReducer = combineSlices(
	userSlice,
	catalogSlice,
	applicationSlice,
	coordinationSlice,
	structureSlice,
	historySlice,
	trackSlice,
	controlSlice,
	statsSlice,
	studentSlice,
	controlGroupSlice,
	mentorSlice,
	dashboardSlice,
	workflowSlice,
	workflowEventsSlice
);
