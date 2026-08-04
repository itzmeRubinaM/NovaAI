import { generateContent, parseJsonResponse } from './geminiService';
import { PORTFOLIO_REVIEW_SYSTEM_PROMPT } from '../constants/prompts';
import { createDoc, listDocs } from '../firebase/firestore';

const COLLECTION = 'portfolioReviews';

export async function analyzePortfolio(url) {
  const prompt = `A user wants an expert review of their portfolio or personal website at this URL: ${url}

You cannot browse the URL directly, so provide a structured, generally-applicable expert review framework populated with your best professional judgment based on common patterns for portfolios at this stage, clearly written as guidance to self-assess against — not as if you have actually visited the specific page. Be specific and actionable rather than generic.

Return ONLY a valid JSON object (no markdown fences) with this exact shape:
{
  "uiScore": number (0-100),
  "uxScore": number (0-100),
  "accessibilityScore": number (0-100),
  "performanceScore": number (0-100),
  "summary": string (2-3 sentences framed as guidance),
  "uiNotes": string[] (4-5 items),
  "uxNotes": string[] (4-5 items),
  "accessibilityNotes": string[] (4-5 items),
  "performanceNotes": string[] (4-5 items),
  "improvementReport": string[] (6-8 prioritized, concrete action items)
}`;

  const raw = await generateContent(prompt, {
    systemInstruction: PORTFOLIO_REVIEW_SYSTEM_PROMPT,
    temperature: 0.5,
    maxOutputTokens: 3072,
  });

  return parseJsonResponse(raw);
}

export async function savePortfolioReview(uid, { url, review }) {
  return createDoc(uid, COLLECTION, { url, ...review });
}

export async function getPortfolioHistory(uid) {
  return listDocs(uid, COLLECTION, { orderByField: 'createdAt', direction: 'desc', max: 50 });
}
