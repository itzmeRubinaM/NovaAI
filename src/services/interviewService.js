import { generateContent, parseJsonResponse } from './geminiService';
import { INTERVIEW_PREP_SYSTEM_PROMPT } from '../constants/prompts';
import { createDoc, listDocs, deleteDocById } from '../firebase/firestore';

const COLLECTION = 'interviewSessions';

export async function generateInterviewQuestions({ role, difficulty = 'intermediate', questionCount = 8 }) {
  const prompt = `Generate ${questionCount} realistic interview questions for a "${role}" position at ${difficulty} difficulty.

Return ONLY a valid JSON object (no markdown fences) with this exact shape:
{
  "questions": [
    {
      "question": string,
      "category": string (e.g. "Behavioral", "Technical", "Situational", "System Design"),
      "modelAnswer": string (a strong, specific model answer, 3-5 sentences),
      "tips": string[] (2-3 short actionable tips for answering well)
    }
  ]
}`;

  const raw = await generateContent(prompt, {
    systemInstruction: INTERVIEW_PREP_SYSTEM_PROMPT,
    temperature: 0.65,
    maxOutputTokens: 4096,
  });

  const parsed = parseJsonResponse(raw);
  return parsed.questions || [];
}

export async function saveInterviewSession(uid, { role, difficulty, questions }) {
  return createDoc(uid, COLLECTION, { role, difficulty, questions, questionCount: questions.length });
}

export async function getInterviewHistory(uid) {
  return listDocs(uid, COLLECTION, { orderByField: 'createdAt', direction: 'desc', max: 50 });
}

export async function deleteInterviewSession(uid, id) {
  return deleteDocById(uid, COLLECTION, id);
}
