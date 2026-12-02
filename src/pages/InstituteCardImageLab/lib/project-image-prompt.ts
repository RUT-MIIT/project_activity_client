export const PROJECT_IMAGE_PROMPT_MAX_LENGTH = 2048;

export const PROJECT_IMAGE_STYLE = `
Create a high-quality stylized 3D illustration for a university
innovation project showcase.

STYLE:
Premium stylized 3D cartoon aesthetic.
Slightly exaggerated proportions, rounded shapes,
smooth surfaces and clean geometric forms.
Playful but professional appearance.
Recognizable objects with simplified details.
Soft plastic-like materials, ambient lighting,
gentle shadows and polished 3D rendering.
Balance realism with creative stylization.

COLORS:
Dominant blue (#0575E6, #5F77F0, #3A4B9E).
Use green for ecology, purple for science and AI,
orange for energy and engineering.
Bright, harmonious colors with balanced contrast.

COMPOSITION:
Clear visual hierarchy and centered composition.
Three-quarter perspective where appropriate.
Show all requested subjects clearly.
Use expressive shapes and subtle depth.
Objects should occupy most of the image.

BACKGROUND:
Isolated subjects on transparent or neutral background.
No scenery, landscapes, gradients or colored panels.

RESTRICTIONS:
No text, letters, numbers, labels, logos, watermarks or UI.
No abstract symbols or unnecessary decorations.
`;

interface ICreateProjectPromptParams {
	title: string;
	description: string;
	visualSubject?: string;
}

export const createProjectPrompt = ({
	title,
	description,
	visualSubject = '',
}: ICreateProjectPromptParams) => {
	const subjectInstruction = visualSubject.trim()
		? `
PRIMARY VISUAL CONTENT — ABSOLUTE PRIORITY:
${visualSubject.trim()}

Show every specified subject clearly and recognizably.
Do not omit, replace or reinterpret requested objects.
`
		: `
PRIMARY VISUAL CONTENT:
Identify the main physical objects from the project title
and context. Prioritize recognizable objects over abstract ideas.
`;

	return `
${subjectInstruction}

PROJECT TITLE:
${title}

PROJECT CONTEXT:
${description}

VISUAL STYLE:
${PROJECT_IMAGE_STYLE}
`.trim();
};
