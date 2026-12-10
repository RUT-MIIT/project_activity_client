import type { ITaskFile, ITaskLink } from '../types/tasks';
import type {
	IProjectTaskArtifactDto,
	IProjectTeamArtifactDto,
	IWorkflowTeamArtifact,
} from '../../../store/workflow/types';

import { API_URL } from '../../../shared/config';

import {
	validateArtifactFileSelection,
	validateArtifactTitle,
	validateArtifactUrl,
} from './artifact-form-validation';
import { formatTaskHistoryDateTime } from './task-history';

export {
	ARTIFACT_MAX_FILE_BYTES,
	ARTIFACT_TITLE_MAX_LENGTH,
	ARTIFACT_URL_MAX_LENGTH,
} from './artifact-form-validation';

export const formatArtifactSize = (bytes: number | null | undefined) => {
	if (bytes == null || bytes < 0) {
		return '';
	}

	if (bytes < 1024) {
		return `${bytes} Б`;
	}

	if (bytes < 1024 * 1024) {
		return `${Math.round(bytes / 1024)} КБ`;
	}

	return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
};

export const resolveWorkflowArtifactUrl = (rawUrl: string) => {
	if (/^https?:\/\//i.test(rawUrl)) {
		return rawUrl;
	}

	try {
		const parsed = new URL(rawUrl, API_URL);
		const { pathname, search } = parsed;

		if (pathname.startsWith('/api')) {
			return `${API_URL}${pathname.slice(4)}${search}`;
		}

		return `${API_URL}${pathname.startsWith('/') ? '' : '/'}${pathname}${search}`;
	} catch {
		return rawUrl.startsWith('/')
			? `${API_URL}${rawUrl.replace(/^\/api/, '')}`
			: rawUrl;
	}
};

const getFileExtension = (fileName: string) => {
	const parts = fileName.trim().toLowerCase().split('.');

	return parts.length > 1 ? parts.pop() || '' : '';
};

/** Подпись на иконке файла — расширение из original_name, иначе из display name. */
export const getArtifactFileExtensionLabel = (file: {
	name: string;
	originalName?: string;
}) => {
	const source = file.originalName?.trim() || file.name.trim();
	const extension = getFileExtension(source);

	return extension ? extension.toUpperCase() : 'FILE';
};

export const validateArtifactLinkInput = (title: string, url: string) => {
	const titleError = validateArtifactTitle(title);

	if (titleError) {
		return titleError;
	}

	const urlError = validateArtifactUrl(url);

	if (urlError) {
		return urlError;
	}

	return null;
};

export const validateArtifactFileInput = (title: string, file: File | null) => {
	const titleError = validateArtifactTitle(title);

	if (titleError) {
		return titleError;
	}

	const fileError = validateArtifactFileSelection(file);

	if (fileError) {
		return fileError;
	}

	return null;
};

export const mapArtifactDtoToTaskLink = (dto: IProjectTaskArtifactDto): ITaskLink => ({
	id: dto.id,
	label: dto.title,
	url: dto.url,
});

export const mapArtifactDtoToTaskFile = (dto: IProjectTaskArtifactDto): ITaskFile => ({
	id: dto.id,
	name: dto.title,
	originalName: dto.original_name || dto.title,
	size: formatArtifactSize(dto.size),
	uploadedAt: formatTaskHistoryDateTime(dto.created_at),
	author: dto.author.full_name,
	url: resolveWorkflowArtifactUrl(dto.url),
});

export const mapArtifactsDtoToTaskFilesAndLinks = (
	dtos: IProjectTaskArtifactDto[]
) => {
	const files: ITaskFile[] = [];
	const links: ITaskLink[] = [];

	dtos.forEach((dto) => {
		if (dto.type === 'link') {
			links.push(mapArtifactDtoToTaskLink(dto));
		} else {
			files.push(mapArtifactDtoToTaskFile(dto));
		}
	});

	return { files, links };
};

export const mapTeamArtifactDto = (
	dto: IProjectTeamArtifactDto
): IWorkflowTeamArtifact => ({
	id: dto.id,
	type: dto.type,
	title: dto.title,
	url:
		dto.type === 'link'
			? resolveWorkflowArtifactUrl(dto.url)
			: resolveWorkflowArtifactUrl(dto.url),
	originalName: dto.original_name || undefined,
	sizeLabel: formatArtifactSize(dto.size),
	uploadedAt: formatTaskHistoryDateTime(dto.created_at),
	authorId: dto.author.id,
	authorFullName: dto.author.full_name,
	taskId: dto.task.id,
	taskTitle: dto.task.title,
});

export const mapTeamArtifactsDto = (dtos: IProjectTeamArtifactDto[]) =>
	dtos.map(mapTeamArtifactDto);