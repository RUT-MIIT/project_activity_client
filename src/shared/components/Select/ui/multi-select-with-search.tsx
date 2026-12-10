import type { IMultiSelectWithSearchProps } from '../types/types';

import { useEffect, useMemo, useRef, useState } from 'react';

import { Checkbox } from '../../Checkbox/ui/checkbox';

import { useOnClickOutside } from '../../../../hooks/useOnClickOutside';

import styles from '../styles/select.module.scss';

export const MultiSelectWithSearch = <T,>({
	options,
	selectedOptions,
	onChange,
	valueKey = 'id' as keyof T,
	labelKey = 'name' as keyof T,
	placeholder = 'Выберите из списка...',
	searchPlaceholder = 'Поиск...',
	listHeight = '160',
}: IMultiSelectWithSearchProps<T>) => {
	const [isOpen, setIsOpen] = useState(false);
	const [searchText, setSearchText] = useState('');
	const selectRef = useRef<HTMLDivElement>(null);
	const searchRef = useRef<HTMLInputElement>(null);

	const getValue = (item: T) => String(item[valueKey]);
	const getLabel = (item: T) => String(item[labelKey]);

	const filteredOptions = useMemo(() => {
		const query = searchText.trim().toLowerCase();

		if (!query) {
			return options;
		}

		return options.filter((item) =>
			getLabel(item).toLowerCase().includes(query)
		);
	}, [options, searchText, labelKey]);

	const closeSelect = () => {
		setIsOpen(false);
		setSearchText('');
	};

	const toggleSelect = () => {
		setIsOpen((prev) => !prev);
	};

	useOnClickOutside(selectRef, closeSelect);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		searchRef.current?.focus();
	}, [isOpen]);

	const handleToggleOption = (option: T) => {
		const keyValue = getValue(option);
		const alreadySelected = selectedOptions.some(
			(o) => getValue(o) === keyValue
		);

		if (alreadySelected) {
			onChange(selectedOptions.filter((o) => getValue(o) !== keyValue));
		} else {
			onChange([...selectedOptions, option]);
		}
	};

	const getSelectedText = () => {
		if (selectedOptions.length === 0) {
			return placeholder;
		}

		if (selectedOptions.length === 1) {
			return getLabel(selectedOptions[0]);
		}

		return `Выбрано: ${selectedOptions.length}`;
	};

	const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		event.stopPropagation();
		setSearchText(event.target.value);
	};

	return (
		<div
			ref={selectRef}
			className={`${styles.select} ${isOpen ? styles.select_status_open : ''}`}
			onClick={toggleSelect}>
			<div className={styles.main}>
				<p
					className={`${styles.title} ${
						selectedOptions.length === 0 ? styles.text_empty : ''
					}`}>
					{getSelectedText()}
				</p>
				<div
					className={`${styles.arrow} ${
						isOpen ? styles.arrow_status_open : ''
					}`}
				/>
			</div>

			<div
				className={`${styles.options} ${
					isOpen ? styles.options_status_open : ''
				}`}
				onClick={(event) => event.stopPropagation()}>
				<div className={styles.optionsSearch}>
					<input
						ref={searchRef}
						type='search'
						value={searchText}
						onChange={handleSearchChange}
						placeholder={searchPlaceholder}
						className={styles.search}
						onClick={(event) => event.stopPropagation()}
					/>
				</div>
				<ul className={`${styles.list} ${styles[`list_height_${listHeight}`]}`}>
					{filteredOptions.length > 0 ? (
						filteredOptions.map((item) => {
							const checked = selectedOptions.some(
								(o) => getValue(o) === getValue(item)
							);

							return (
								<li
									key={getValue(item)}
									className={`${styles.item} ${styles.item_type_select} ${
										checked ? styles.item_selected : ''
									}`}
									onClick={(event) => event.stopPropagation()}>
									<Checkbox
										checked={checked}
										label={getLabel(item)}
										onChange={() => handleToggleOption(item)}
									/>
								</li>
							);
						})
					) : (
						<li className={styles.item}>
							<p className={`${styles.text} ${styles.text_empty}`}>
								Результаты не найдены.
							</p>
						</li>
					)}
				</ul>
			</div>
		</div>
	);
};