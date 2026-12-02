import type { FC, FormEvent } from 'react';

import { useCallback, useEffect, useState } from 'react';

import { Section } from '../../../shared/components/Section';
import { Button } from '../../../shared/components/Button/ui/button';
import {
	FormField,
	FormInput,
	FormTextarea,
} from '../../../shared/components/Form/components';
import { Badge } from '../../../shared/components/Badge/ui/badge';
import { Preloader } from '../../../shared/components/Preloader/ui/preloader';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';
import { generateProjectImage, getAiUsage } from '../../../shared/api/ai';
import type { IAiUsageResponse } from '../../../shared/api/ai';
import { getErrorMessage } from '../../../shared/lib/getErrorMessage';

import {
	PROJECT_IMAGE_PROMPT_MAX_LENGTH,
	createProjectPrompt,
} from '../lib/project-image-prompt';

import styles from '../styles/institute-card-image-lab.module.scss';

const formatNeurons = (value: number) =>
	value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });

const getUtcMidnightCountdown = () => {
	const now = Date.now();
	const nextMidnight = Date.UTC(
		new Date(now).getUTCFullYear(),
		new Date(now).getUTCMonth(),
		new Date(now).getUTCDate() + 1
	);
	const diff = Math.max(0, nextMidnight - now);
	const hours = Math.floor(diff / 3_600_000);
	const minutes = Math.floor((diff % 3_600_000) / 60_000);
	const seconds = Math.floor((diff % 60_000) / 1000);

	const pad = (value: number) => String(value).padStart(2, '0');

	return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

export const InstituteCardImageLab: FC = () => {
	const { showToast } = useToast();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [image, setImage] = useState<string | null>(null);
	const [visualSubject, setVisualSubject] = useState('');
	const [isGenerating, setIsGenerating] = useState(false);
	const [usage, setUsage] = useState<IAiUsageResponse | null>(null);
	const [usageError, setUsageError] = useState('');
	const [isUsageLoading, setIsUsageLoading] = useState(true);
	const [utcCountdown, setUtcCountdown] = useState(getUtcMidnightCountdown);

	const loadUsage = useCallback(async () => {
		setIsUsageLoading(true);
		setUsageError('');

		try {
			const data = await getAiUsage();
			setUsage(data);
		} catch (err) {
			setUsage(null);
			setUsageError(getErrorMessage(err));
			showToast({
				title: 'Не удалось загрузить статистику',
				text: getErrorMessage(err),
				type: 'error',
			});
		} finally {
			setIsUsageLoading(false);
		}
	}, [showToast]);

	useEffect(() => {
		void loadUsage();
	}, [loadUsage]);

	useEffect(() => {
		const tick = () => {
			const next = getUtcMidnightCountdown();
			setUtcCountdown(next);

			if (next === '00:00:00') {
				void loadUsage();
			}
		};

		const intervalId = window.setInterval(tick, 1000);

		return () => window.clearInterval(intervalId);
	}, [loadUsage]);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!title.trim() || !description.trim()) {
			showToast({
				title: 'Не удалось сгенерировать',
				text: 'Укажите название и контекст проекта',
				type: 'error',
			});
			return;
		}

		const prompt = createProjectPrompt({
			title: title.trim(),
			description: description.trim(),
			visualSubject: visualSubject.trim(),
		});

		if (prompt.length > PROJECT_IMAGE_PROMPT_MAX_LENGTH) {
			showToast({
				title: 'Слишком длинный prompt',
				text: 'Сократите контекст проекта или объект на изображении.',
				type: 'error',
			});
			return;
		}

		setIsGenerating(true);
		setImage(null);

		try {
			const data = await generateProjectImage(prompt, 2);

			if (!data.image) {
				showToast({
					title: 'Не удалось сгенерировать',
					text: 'Сервер не вернул изображение',
					type: 'error',
				});
				return;
			}

			setImage(data.image);
			void loadUsage();
		} catch (err) {
			showToast({
				title: 'Не удалось сгенерировать',
				text: getErrorMessage(err),
				type: 'error',
			});
		} finally {
			setIsGenerating(false);
		}
	};

	return (
		<Section
			sectionTitle={{ text: 'Тест генерации обложек карточек' }}
			sectionDescription='Скрытая страница для ответственного от института. Prompt собирается на фронте и отправляется в бэкенд (JWT, FLUX, до 10 запросов в минуту). Суточная статистика расхода нейронов в Cloudflare может обновляться с задержкой, не сразу после каждой генерации.'>
			{isUsageLoading && !usage && (
				<div className={styles.usageLoader}>
					<Preloader />
				</div>
			)}

			{usageError && !usage && !isUsageLoading && (
				<p className={styles.usageHint}>{usageError}</p>
			)}

			{usage && (
				<div className={styles.usageRow}>
					<div className={`${styles.statCard} ${styles.statCard_main}`}>
						<p className={styles.statCard__title}>
							Расход нейронов Cloudflare AI
						</p>
						<div className={styles.statCard__bar} aria-hidden>
							<div
								className={styles.statCard__barFill}
								style={{ width: `${usage.percent}%` }}
							/>
						</div>
						<div className={styles.statCard__mainMetrics}>
							<div>
								<span className={styles.statCard__label}>Использовано</span>
								<span className={styles.statCard__value}>
									{formatNeurons(usage.used)} / {formatNeurons(usage.limit)}
								</span>
							</div>
							<p className={styles.statCard__reportDate}>
								Дата отчёта: {usage.date}
							</p>
						</div>
					</div>

					<div className={`${styles.statCard} ${styles.statCard_metric}`}>
						<span className={styles.statCard__label}>Запросов</span>
						<span className={styles.statCard__valueLarge}>
							{usage.requests}
						</span>
						<span className={styles.statCard__unit} aria-hidden>
							{'\u00a0'}
						</span>
					</div>

					<div className={`${styles.statCard} ${styles.statCard_metric}`}>
						<span className={styles.statCard__label}>Осталось</span>
						<span className={styles.statCard__valueLarge}>
							{formatNeurons(usage.remaining)}
						</span>
						<span className={styles.statCard__unit}>нейр.</span>
					</div>

					<div className={`${styles.statCard} ${styles.statCard_metric}`}>
						<span className={styles.statCard__label}>В среднем за запрос</span>
						<span className={styles.statCard__valueLarge}>
							{formatNeurons(usage.averagePerRequest)}
						</span>
						<span className={styles.statCard__unit}>нейр.</span>
					</div>

					<div className={`${styles.statCard} ${styles.statCard_metric}`}>
						<span className={styles.statCard__label}>До сброса</span>
						<span className={styles.statCard__valueLarge}>{utcCountdown}</span>
						<span className={styles.statCard__unit} aria-hidden>
							{'\u00a0'}
						</span>
					</div>
				</div>
			)}

			{(!isUsageLoading || usage) && (
				<div className={styles.page}>
					<div className={styles.panel}>
						<p className={styles.panel__title}>Параметры генерации</p>
						<form className={styles.form} onSubmit={handleSubmit}>
							<FormField
								title='Название проекта'
								withInfo
								infoText='Краткое название, как на карточке витрины.'>
								<FormInput
									name='title'
									value={title}
									placeholder='Например, Цифровой журнал дефектов пути'
									onChange={(event) => setTitle(event.target.value)}
								/>
							</FormField>
							<FormField
								title='Контекст проекта'
								withInfo
								infoText='Суть и назначение проекта: из контекста и названия строится prompt для иллюстрации.'>
								<FormTextarea
									name='description'
									value={description}
									onChange={(event) => setDescription(event.target.value)}
								/>
							</FormField>
							<FormField
								title='Что должно быть изображено?'
								withInfo
								infoText='Укажите конкретный объект, который обязательно должен присутствовать на изображении. Это пожелание имеет приоритет над названием и контекстом проекта.'>
								<FormInput
									name='visualSubject'
									value={visualSubject}
									placeholder='Например, современный пассажирский электропоезд'
									onChange={(event) => setVisualSubject(event.target.value)}
								/>
							</FormField>
							<Button
								type='submit'
								text={isGenerating ? 'Генерация…' : 'Сгенерировать обложку'}
								color='blue'
								isBlock={isGenerating || !title.trim() || !description.trim()}
							/>
						</form>
					</div>

					<div className={styles.preview}>
						<p className={styles.preview__label}>Превью карточки</p>
						<article className={styles.card}>
							<div className={styles.card__cover}>
								{isGenerating ? (
									<div className={styles.card__coverLoader}>
										<Preloader />
									</div>
								) : image ? (
									<img className={styles.card__image} src={image} alt='' />
								) : (
									<div className={styles.card__placeholder}>
										Здесь появится сгенерированная обложка
									</div>
								)}
							</div>
							<div className={styles.card__header}>
								<Badge text='Тест' color='blue' />
							</div>
							<div className={styles.card__main}>
								<h3 className={styles.card__title}>
									{title.trim() || 'Название проекта'}
								</h3>
								<p className={styles.card__text}>
									{description.trim() || 'Контекст проекта'}
								</p>
							</div>
						</article>
					</div>
				</div>
			)}
		</Section>
	);
};
