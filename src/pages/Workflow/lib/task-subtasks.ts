const SUBTASK_TEXT_MAX_LENGTH = 500;

export const validateTaskSubtaskText = (raw: string): string | null => {
	const text = raw.trim();

	if (!text) {
		return 'Введите текст подзадачи';
	}

	if (text.length > SUBTASK_TEXT_MAX_LENGTH) {
		return `Текст подзадачи не длиннее ${SUBTASK_TEXT_MAX_LENGTH} символов`;
	}

	return null;
};

export const normalizeTaskSubtaskText = (raw: string) => raw.trim();

export const SUBTASK_TEXT_LIMIT = SUBTASK_TEXT_MAX_LENGTH;