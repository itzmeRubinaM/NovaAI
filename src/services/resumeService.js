import { generateContent, parseJsonResponse } from './geminiService';
import { RESUME_ANALYSIS_SYSTEM_PROMPT } from '../constants/prompts';
import { createDoc, listDocs } from '../firebase/firestore';

const COLLECTION = 'resumeAnalyses';

/**
 * Sends extracted resume text to Gemini and returns a structured analysis.
 * @param {string} resumeText
 * @param {string} [targetRole]
 */
export async function analyzeResume(resumeText, targetRole = '') {
  const prompt = `Analyze the following resume${targetRole ? ` for a "${targetRole}" role` : ''}.

Return ONLY a valid JSON object (no markdown fences, no commentary) with this exact shape:
{
  "atsScore": number (0-100),
  "overallSummary": string (2-3 sentences),
  "strengths": string[] (4-6 items),
  "weaknesses": string[] (4-6 items),
  "keywordSuggestions": string[] (6-10 relevant industry/role keywords missing or underused),
  "formattingReview": string[] (3-5 specific formatting observations),
  "improvementTips": string[] (5-7 concrete, actionable tips),
  "sectionScores": { "summary": number, "experience": number, "skills": number, "education": number, "formatting": number }
}

Resume text:
"""
${resumeText.slice(0, 15000)}
"""`;

  const raw = await generateContent(prompt, {
    systemInstruction: RESUME_ANALYSIS_SYSTEM_PROMPT,
    temperature: 0.4,
    maxOutputTokens: 2048,
  });

  return parseJsonResponse(raw);
}

export async function saveResumeAnalysis(uid, analysis, fileName) {
  return createDoc(uid, COLLECTION, {
    fileName: fileName || 'resume.pdf',
    atsScore: analysis.atsScore,
    analysis,
  });
}

export async function getResumeHistory(uid) {
  return listDocs(uid, COLLECTION, { orderByField: 'createdAt', direction: 'desc', max: 50 });
}
