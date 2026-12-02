import { useEffect } from 'react';

import { useDispatch, useSelector } from '../store';
import { getWorkflowReferenceAction } from './actions';

export const useWorkflowReference = () => {
	const dispatch = useDispatch();
	const referenceLoaded = useSelector((state) => state.workflow.referenceLoaded);

	useEffect(() => {
		if (!referenceLoaded) {
			dispatch(getWorkflowReferenceAction());
		}
	}, [dispatch, referenceLoaded]);

	return referenceLoaded;
};