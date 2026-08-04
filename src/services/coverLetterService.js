import { generateContent } from './geminiService';
import { COVER_LETTER_SYSTEM_PROMPT } from '../constants/prompts';
import { createDoc, listDocs, deleteDocById } from '../firebase/firestore';

const COLLECTION = 'coverLetters';

const TONE_DESCRIPTIONS = {
  professional: 'formal, polished, and confident',
  enthusiastic: 'energetic, warm, and genuinely excited about the opportunity',
  concise: 'brief, direct, and to the point — no filler',
  confident: 'assertive and outcome-focused, emphasizing measurable impact',
};

export async function generateCoverLetter({ company, role, jobDescription, tone = 'professional', applicantBackground = '' }) {
  const prompt = `Write a ${TONE_DESCRIPTIONS[tone] || TONE_DESCRIPTIONS.professional} cover letter for the role of "${role}" at "${company}".

${applicantBackground ? `Applicant background:\n${applicantBackground}\n\n` : ''}Job description:
"""
${jobDescription.slice(0, 8000)}
"""

Requirements:
- 3-4 paragraphs, around 300-400 words total.
- Open with a specific, non-generic hook tied to the company or role.
- Reference 2-3 concrete skills or experiences that map to the job description.
- Close with a confident call to action.
- Do not include placeholder brackets like [Your Name] — write it as a ready-to-send letter addressed generically to "Hiring Manager" unless a name is implied.
- Return plain text only, no markdown formatting.`;

  const text = await generateContent(prompt, {
    systemInstruction: COVER_LETTER_SYSTEM_PROMPT,
    temperature: 0.75,
    maxOutputTokens: 1536,
  });

  return text;
}

export async function saveCoverLetter(uid, { company, role, tone, content }) {
  return createDoc(uid, COLLECTION, { company, role, tone, content });
}

export async function getCoverLetterHistory(uid) {
  return listDocs(uid, COLLECTION, { orderByField: 'createdAt', direction: 'desc', max: 50 });
}

export async function deleteCoverLetter(uid, id) {
  return deleteDocById(uid, COLLECTION, id);
}
