import {
	httpUrl,
	maxLength,
	requiredTrimmed,
} from '../../../shared/lib/validationRules';

export const ARTIFACT_MAX_FILE_BYTES = 20 * 1024 * 1024;
export const ARTIFACT_TITLE_MAX_LENGTH = 255;
export const ARTIFACT_URL_MAX_LENGTH = 2048;

export type TArtifactValidationRule = {
	validate: (value: string) => boolean;
	errorMessage: string;
};

export const artifactTitleValidators: TArtifactValidationRule[] = [
	requiredTrimmed('Укажите название артефакта'),
	maxLength(
		ARTIFACT_TITLE_MAX_LENGTH,
		`Название не длиннее ${ARTIFACT_TITLE_MAX_LENGTH} символов`
	),
];

export const artifactUrlValidators: TArtifactValidationRule[] = [
	requiredTrimmed('Укажите ссылку'),
	maxLength(
		ARTIFACT_URL_MAX_LENGTH,
		`Ссылка не длиннее ${ARTIFACT_URL_MAX_LENGTH} символов`
	),
	httpUrl(),
];

export const getFirstValidationError = (
	value: string,
	rules: TArtifactValidationRule[]
) => {
	const trimmed = value.trim();

	for (const rule of rules) {
		if (!rule.validate(trimmed)) {
			return rule.errorMessage;
		}
	}

	return '';
};

export const toFormFieldError = (errorText: string, isShow = Boolean(errorText)) => ({
	text: errorText,
	isShow,
});

const getFileExtension = (fileName: string) => {
	const parts = fileName.trim().toLowerCase().split('.');

	return parts.length > 1 ? parts.pop() || '' : '';
};

const ALLOWED_FILE_EXTENSIONS = new Set([
	'pdf',
	'doc',
	'docx',
	'xls',
	'xlsx',
	'ppt',
	'pptx',
	'odt',
	'ods',
	'odp',
	'rtf',
	'txt',
	'md',
	'csv',
	'png',
	'jpg',
	'jpeg',
	'webp',
	'gif',
	'zip',
	'rar',
	'7z',
]);

export const validateArtifactFileSelection = (file: File | null) => {
	if (!file) {
		return 'Выберите файл';
	}

	if (file.size <= 0) {
		return 'Файл не должен быть пустым';
	}

	if (file.size > ARTIFACT_MAX_FILE_BYTES) {
		return 'Размер файла не больше 20 МБ';
	}

	const extension = getFileExtension(file.name);

	if (!extension || !ALLOWED_FILE_EXTENSIONS.has(extension)) {
		return 'Формат файла не поддерживается';
	}

	return '';
};

export const validateArtifactTitle = (title: string) =>
	getFirstValidationError(title, artifactTitleValidators);

export const validateArtifactUrl = (url: string) =>
	getFirstValidationError(url, artifactUrlValidators);

export const isArtifactLinkFormValid = (title: string, url: string) =>
	!validateArtifactTitle(title) && !validateArtifactUrl(url);

export const isArtifactFileFormValid = (title: string, file: File | null) =>
	!validateArtifactTitle(title) && !validateArtifactFileSelection(file);