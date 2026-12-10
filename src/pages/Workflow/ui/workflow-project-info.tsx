import type { FC } from 'react';
import type { IWorkflowTeamProject } from '../../../store/workflow/types';

import { useEffect } from 'react';
import { useDispatch, useSelector } from '../../../store/store';
import { getWorkflowTeamProjectAction } from '../../../store/workflow/actions';
import {
	selectWorkflowTeamProject,
	selectWorkflowTeamProjectError,
	selectWorkflowTeamProjectLoaded,
	selectWorkflowTeamProjectLoading,
} from '../../../store/workflow/selectors';

import { Card } from '../../../shared/components/Card/ui';
import { Text } from '../../../shared/components/Typography';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import {
	FormField,
	FormInputStub,
} from '../../../shared/components/Form/components';
import { isCaseApplication } from '../../../shared/lib/lib';

import { formFieldMainData } from '../../../widgets/CreateApplication/lib/helpers';
import { displayProjectFieldValue } from '../lib/project-info';
import {
	isTeamProjectNotSelectedError,
	WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT,
} from '../lib/team-project-enrollment';

import styles from '../styles/workflow.module.scss';

const fieldTitle = (title: string) => title.replace('*', '').trim();

const ProjectInfoFields: FC<{ project: IWorkflowTeamProject }> = ({
	project,
}) => {
	const isCase = isCaseApplication(project.applicationKind);
	const show = displayProjectFieldValue;

	return (
		<>
			{project.isCompetitiveSelection && (
				<Notice
					type='warning'
					title='Конкурсный отбор'
					text='Заказчик будет проводить отбор команд. Команды, которые не пройдут отбор, смогут выбрать другой доступный проект.'
					style={{ margin: '0 0 12px 0' }}
				/>
			)}
			<FormField title={fieldTitle(formFieldMainData.company.title)}>
				<FormInputStub value={show(project.company)} />
			</FormField>
			<FormField title={fieldTitle(formFieldMainData.project_level.title)}>
				<FormInputStub value={show(project.projectLevel)} />
			</FormField>

			{isCase ? (
				<FormField title={fieldTitle(formFieldMainData.case_description.title)}>
					<FormInputStub value={show(project.caseDescription)} />
				</FormField>
			) : (
				<>
					<FormField title={fieldTitle(formFieldMainData.problem_holder.title)}>
						<FormInputStub value={show(project.problemHolder)} />
					</FormField>
					<FormField title={fieldTitle(formFieldMainData.goal.title)}>
						<FormInputStub value={show(project.goal)} />
					</FormField>
					<FormField title={fieldTitle(formFieldMainData.barrier.title)}>
						<FormInputStub value={show(project.barrier)} />
					</FormField>
					<FormField
						title={fieldTitle(formFieldMainData.existing_solutions.title)}>
						<FormInputStub value={show(project.existingSolutions)} />
					</FormField>
				</>
			)}

			<FormField title={fieldTitle(formFieldMainData.context.title)}>
				<FormInputStub value={show(project.context)} />
			</FormField>
			<FormField title={formFieldMainData.stakeholders.title}>
				<FormInputStub value={show(project.stakeholders)} />
			</FormField>
			<FormField title={formFieldMainData.recommended_tools.title}>
				<FormInputStub value={show(project.recommendedTools)} />
			</FormField>
			<FormField title={formFieldMainData.experts.title}>
				<FormInputStub value={show(project.experts)} />
			</FormField>
		</>
	);
};

export const WorkflowProjectInfo: FC = () => {
	const dispatch = useDispatch();
	const project = useSelector(selectWorkflowTeamProject);
	const isLoading = useSelector(selectWorkflowTeamProjectLoading);
	const isLoaded = useSelector(selectWorkflowTeamProjectLoaded);
	const error = useSelector(selectWorkflowTeamProjectError);

	useEffect(() => {
		dispatch(getWorkflowTeamProjectAction());
	}, [dispatch]);

	const title = project?.title || 'Исходная информация';
	const showCardPreloader = isLoading && !isLoaded;

	return (
		<div className={styles.page}>
			<div className={styles.info}>
				<Card
					title={title}
					subtitle='Описание проекта и исходные данные заявки'>
					{showCardPreloader ? (
						<Preloader />
					) : error ? (
						<Notice
							type={isTeamProjectNotSelectedError(error) ? 'info' : 'error'}
							title={
								isTeamProjectNotSelectedError(error)
									? 'Проект не выбран'
									: 'Исходная информация'
							}
							text={
								isTeamProjectNotSelectedError(error)
									? WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT
									: error
							}
						/>
					) : project ? (
						<ProjectInfoFields project={project} />
					) : (
						<Notice
							type='info'
							title='Проект не выбран'
							text={WORKFLOW_TEAM_NOT_ENROLLED_NOTICE_TEXT}
						/>
					)}
				</Card>

				<Card
					title='Материалы для работы'
					subtitle='Шаблоны и файлы, которые доступны команде с начала проекта'>
					<Text text='Список пока пуст.' color='grey' />
				</Card>
			</div>
		</div>
	);
};