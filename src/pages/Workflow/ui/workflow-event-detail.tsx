import type { FC } from 'react';
import type { IWorkflowEvent } from '../types/events';

import { useState } from 'react';

import { Badge } from '../../../shared/components/Badge/ui/badge';
import { Button } from '../../../shared/components/Button/ui/button';
import { Field } from '../../../shared/components/Field/ui/field';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { downloadWorkflowEventFile } from '../../../shared/api/workflow-events';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import {
	formatEventFormat,
	formatEventSchedule,
	getEventStatus,
	getEventTypeColor,
	getEventTypeText,
} from '../lib/events';

import { WorkflowEventStatus } from './workflow-event-status';

import styles from '../styles/events.module.scss';

interface IWorkflowEventDetailProps {
	event: IWorkflowEvent;
	onOpenModule?: (path: string) => void;
}

const formatAudience = (event: IWorkflowEvent) => {
	const parts: string[] = [];

	if (event.targetGroupNames && event.targetGroupNames.length > 0) {
		parts.push(`Группы: ${event.targetGroupNames.join(', ')}`);
	}

	if (event.targetTeamNames && event.targetTeamNames.length > 0) {
		parts.push(`Команды: ${event.targetTeamNames.join(', ')}`);
	}

	return parts.join(' · ');
};

export const WorkflowEventDetail: FC<IWorkflowEventDetailProps> = ({
	event,
	onOpenModule,
}) => {
	const { showToast } = useToast();
	const [isDownloading, setIsDownloading] = useState(false);
	const status = getEventStatus(event);
	const audience = formatAudience(event);
	const typeLabel = event.eventTypeTitle || getEventTypeText(event.type);
	const locationLabel =
		event.format === 'offline'
			? event.place
			: event.format === 'online'
				? event.meetingUrl
				: event.place || event.meetingUrl;

	const canOpenAssessment =
		event.type === 'assessment' &&
		status === 'active' &&
		Boolean(event.relatedModulePath);

	const handleDownloadFile = async () => {
		if (!event.fileDownloadPath) {
			return;
		}

		setIsDownloading(true);

		try {
			const blob = await downloadWorkflowEventFile(event.id);
			const objectUrl = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			anchor.href = objectUrl;
			anchor.download = event.fileOriginalName || event.fileTitle || 'file';
			anchor.click();
			URL.revokeObjectURL(objectUrl);
		} catch (error) {
			showToast({
				title: 'Не удалось скачать файл',
				text: getErrorMessage(error),
				type: 'error',
			});
		} finally {
			setIsDownloading(false);
		}
	};

	return (
		<div className={styles.detail}>
			<div className={styles.detail__badges}>
				<Badge text={typeLabel} color={getEventTypeColor(event.type)} />
				<WorkflowEventStatus status={status} />
			</div>

			<Field title='Дата и время' text={formatEventSchedule(event)} />

			{event.format && (
				<Field title='Формат проведения' text={formatEventFormat(event.format)} />
			)}

			{locationLabel && event.format === 'offline' && (
				<Field title='Место проведения' text={locationLabel} />
			)}

			{locationLabel && event.format === 'online' && (
				<Field title='Ссылка для подключения' text={locationLabel} />
			)}

			{locationLabel && !event.format && (
				<Field title='Место или ссылка' text={locationLabel} />
			)}

			{audience && <Field title='Получатели' text={audience} />}

			{event.createdByName && (
				<Field title='Создал' text={event.createdByName} />
			)}

			{event.assessmentKind && (
				<Field title='Вид оценивания' text={event.assessmentKind} />
			)}

			{event.description && <Field title='Описание' text={event.description} />}

			{event.resultRequirements && (
				<Field title='Требования к результату' text={event.resultRequirements} />
			)}

			{event.criteria && <Field title='Критерии' text={event.criteria} />}

			{event.preparation && (
				<Field title='Требования к подготовке' text={event.preparation} />
			)}

			{event.extra && (
				<Field title='Дополнительная информация' text={event.extra} />
			)}

			{event.fileDownloadPath && (
				<div className={styles.detail__link}>
					<p className={styles.detail__label}>Файл</p>
					<button
						type='button'
						className={styles.detail__anchorLink}
						disabled={isDownloading}
						onClick={() => {
							void handleDownloadFile();
						}}>
						{isDownloading
							? 'Скачивание…'
							: event.fileTitle || event.fileOriginalName || 'Вложение'}
					</button>
				</div>
			)}

			{event.type === 'assessment' && event.relatedModulePath && (
				canOpenAssessment ? (
					<Button
						text={event.relatedModuleLabel || 'Перейти к оцениванию'}
						color='blue'
						onClick={() => onOpenModule?.(event.relatedModulePath || '')}
					/>
				) : (
					<Notice
						type='info'
						title='Форма оценивания недоступна'
						text='Заполнить форму можно только в период проведения оценивания.'
					/>
				)
			)}
		</div>
	);
};