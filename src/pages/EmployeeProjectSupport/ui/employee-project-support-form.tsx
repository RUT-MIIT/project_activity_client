import type { FC, FormEvent } from 'react';

import { useEffect, useState } from 'react';

import { useSelector } from '../../../store/store';
import { Section } from '../../../shared/components/Section';
import { Form } from '../../../shared/components/Form/ui/form';
import {
	FormButtons,
	FormField,
	FormInput,
	FormTextarea,
} from '../../../shared/components/Form/components';
import { Button } from '../../../shared/components/Button/ui/button';
import { MultiSelect } from '../../../shared/components/Select/ui/multi-select';
import { Checkbox } from '../../../shared/components/Checkbox/ui/checkbox';
import { Notice } from '../../../shared/components/Notice/ui/notice';
import { useToast } from '../../../shared/components/ToastProvider/ui/ToastProvider';

import {
	interactionFormatOptions,
	studentHelpTypeOptions,
} from '../lib/constants';
import { normalizeEmployeeProjectSupportForm } from '../lib/normalize';
import {
	emptyEmployeeProjectSupportForm,
	type IEmployeeProjectSupportFormValues,
} from '../lib/types';
import {
	loadEmployeeProjectSupportForm,
	saveEmployeeProjectSupportForm,
} from '../lib/storage';
import { ExpertiseAreaPicker } from './expertise-area-picker';
import { ExpertPreviewCard } from './expert-preview-card';

import styles from '../styles/employee-project-support.module.scss';

export const EmployeeProjectSupportForm: FC = () => {
	const { showToast } = useToast();
	const user = useSelector((state) => state.user.user);
	const [values, setValues] = useState<IEmployeeProjectSupportFormValues>(
		emptyEmployeeProjectSupportForm
	);
	const [isDirty, setIsDirty] = useState(false);

	useEffect(() => {
		if (!user?.id) {
			return;
		}

		const saved = loadEmployeeProjectSupportForm(user.id);

		if (saved) {
			setValues(saved);
		}
	}, [user?.id]);

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (!user?.id) {
			return;
		}

		if (!values.position.trim()) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Укажите должность',
				type: 'error',
			});
			return;
		}

		if (values.expertiseAreaIds.length === 0) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Выберите хотя бы одну область экспертизы',
				type: 'error',
			});
			return;
		}

		if (!values.experienceDescription.trim()) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Заполните описание профессионального опыта',
				type: 'error',
			});
			return;
		}

		if (values.helpTypeIds.length === 0) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Выберите виды помощи студентам',
				type: 'error',
			});
			return;
		}

		if (values.interactionFormatIds.length === 0) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Выберите формат взаимодействия',
				type: 'error',
			});
			return;
		}

		if (!values.contacts.trim()) {
			showToast({
				title: 'Не удалось сохранить',
				text: 'Укажите контактные данные',
				type: 'error',
			});
			return;
		}

		saveEmployeeProjectSupportForm(user.id, {
			...values,
			position: values.position.trim(),
			experienceDescription: values.experienceDescription.trim(),
			contacts: values.contacts.trim(),
		});
		setIsDirty(false);

		showToast({
			title: 'Анкета сохранена',
			text: 'Данные сохранены локально. Отправка на сервер будет подключена позже.',
			type: 'success',
		});
	};

	const patch = (partial: Partial<IEmployeeProjectSupportFormValues>) => {
		setValues((prev) => ({ ...prev, ...partial }));
		setIsDirty(true);
	};

	return (
		<Section
			sectionWidth='full'
			sectionTitle={{ text: 'Анкета эксперта' }}
			sectionDescription='Если вы готовы помогать студентам с выполнением проектов и имеете опыт в профессиональных областях, вы можете стать экспертом. Заполните соответствующие поля анкеты эксперта и разрешите публикацию вашей карточки.'>
			<div className={styles.page}>
				<div className={styles.panel}>
					<Form name='employee-project-support' onSubmit={handleSubmit}>
						<FormField
							title='Должность'
							withInfo
							infoText='Укажите должность в организации, как её должны видеть студенты.'>
							<FormInput
								name='position'
								value={values.position}
								placeholder='Например, инженер-программист'
								onChange={(event) => patch({ position: event.target.value })}
							/>
						</FormField>

						<FormField
							title='Области экспертизы'
							withInfo
							infoText='Выберите одну или несколько сфер из справочника проектной деятельности.'>
							<ExpertiseAreaPicker
								selectedIds={values.expertiseAreaIds}
								onChange={(expertiseAreaIds) => patch({ expertiseAreaIds })}
							/>
						</FormField>

						<FormField
							title='Описание профессионального опыта'
							withInfo
							infoText='Кратко: чем вы занимаетесь, какой опыт релевантен для студенческих проектов.'>
							<FormTextarea
								name='experienceDescription'
								value={values.experienceDescription}
								onChange={(event) =>
									patch({ experienceDescription: event.target.value })
								}
							/>
						</FormField>

						<FormField
							title='Виды помощи студентам'
							withInfo
							infoText='Отметьте форматы, в которых вы готовы помогать команде.'>
							<MultiSelect
								options={[...studentHelpTypeOptions]}
								selectedOptions={studentHelpTypeOptions.filter((option) =>
									values.helpTypeIds.includes(option.id)
								)}
								onChange={(selected) =>
									patch({
										helpTypeIds: selected.map((item) => item.id),
									})
								}
								placeholder='Выберите виды помощи'
								listHeight='240'
							/>
						</FormField>

						<FormField
							title='Формат взаимодействия'
							withInfo
							infoText='Укажите, в каком формате вы готовы консультировать команды — очно, онлайн или оба варианта.'>
							<MultiSelect
								options={[...interactionFormatOptions]}
								selectedOptions={interactionFormatOptions.filter((option) =>
									values.interactionFormatIds.includes(option.id)
								)}
								onChange={(selected) =>
									patch({
										interactionFormatIds: selected.map((item) => item.id),
									})
								}
								placeholder='Очно, онлайн'
								listHeight='120'
							/>
						</FormField>

						<FormField
							title='Контактные данные'
							withInfo
							infoText='E-mail и номер аудитории — как с вами связаться студентам при очных консультациях.'>
							<FormInput
								name='contacts'
								value={values.contacts}
								placeholder='email@example.com, ауд. 301'
								onChange={(event) => patch({ contacts: event.target.value })}
							/>
						</FormField>

						<FormField
							title='Публикация карточки'
							withInfo
							infoText='Карточка не будет опубликована без вашего разрешения. В любой момент вы сможете отключить её — снимите галочку и сохраните анкету.'>
							<div className={styles.publishField}>
								<Checkbox
									checked={values.readyToConsult}
									onChange={(readyToConsult) => patch({ readyToConsult })}>
									Я готов консультировать команды
								</Checkbox>
							</div>
						</FormField>

						<FormButtons withMargin>
							<Button type='submit' text='Сохранить анкету' color='blue' />
							{isDirty && (
								<Button
									type='button'
									text='Сбросить'
									color='white'
									onClick={() => {
										if (!user?.id) {
											return;
										}

										const saved = loadEmployeeProjectSupportForm(user.id);

										setValues(
											saved ?? normalizeEmployeeProjectSupportForm(null)
										);
										setIsDirty(false);
									}}
								/>
							)}
						</FormButtons>
					</Form>
				</div>

				<aside className={styles.previewColumn}>
					<Notice
						type='info'
						title='Публикация карточки'
						text='Чтобы карточка стала видна студентам, разрешите публикацию вашей карточки в конце анкеты.'
					/>
					<ExpertPreviewCard user={user} values={values} />
				</aside>
			</div>
		</Section>
	);
};