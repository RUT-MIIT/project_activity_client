const COMMENT_MAX_LENGTH = 2000;

export const validateTaskCommentText = (raw: string): string | null => {
	const text = raw.trim();

	if (!text) {
		return 'Введите текст комментария';
	}

	if (text.length > COMMENT_MAX_LENGTH) {
		return `Комментарий не длиннее ${COMMENT_MAX_LENGTH} символов`;
	}

	return null;
};

export const normalizeTaskCommentText = (raw: string) => raw.trim();