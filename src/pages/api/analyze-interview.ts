import { NextApiRequest, NextApiResponse } from 'next';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { env } from '../../env';

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY
});

function cleanAndParseJSON(text: string): any {
  // Remove markdown code blocks
  let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '');
  
  // Try to parse directly first
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    // If that fails, try to extract JSON from the text
    const jsonRegex = /{[\s\S]*}/;
    const match = cleaned.match(jsonRegex);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (error2) {
        console.error('Error parsing extracted JSON:', error2);
      }
    }
  }
  return null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { fileName, jobPosition, companyName, jobDescription } = req.body;

    if (!fileName) {
      return res.status(400).json({ error: 'Missing fileName' });
    }

    const transcriptPath = path.join(process.cwd(), 'public', 'transcripts', fileName);
    const emotionPath = path.join(process.cwd(), 'public', 'emotion_data.txt');
    
    if (!fs.existsSync(transcriptPath)) {
      return res.status(404).json({ error: 'Transcript file not found' });
    }
    if (!fs.existsSync(emotionPath)) {
      return res.status(404).json({ error: 'Emotion data file not found' });
    }

    const transcriptContent = fs.readFileSync(transcriptPath, 'utf-8');
    const emotionContent = fs.readFileSync(emotionPath, 'utf-8');

    // Create job context for more relevant analysis
    const jobContext = jobPosition && companyName ? 
      `Position: ${jobPosition}\nCompany: ${companyName}${jobDescription ? `\nJob Description: ${jobDescription}` : ''}` : 
      'General Interview';

    const prompt = `
      Given the following interview transcript and emotion data, provide a detailed interview analysis in JSON format.
      
      ${jobContext !== 'General Interview' ? `This interview was for: ${jobContext}` : ''}
      
      Return ONLY valid JSON with this exact structure:
      {
        "overall_score": number,
        "confidence_score": number,
        "communication_score": number,
        "technical_score": number,
        "cultural_fit_score": number,
        "strengths": [
          "string - specific strength with detailed explanation"
        ],
        "weaknesses": [
          "string - area for improvement with specific suggestions"  
        ],
        "recommendations": [
          "string - actionable recommendation for improvement"
        ],
        "interview_summary": "string - 2-3 sentence overall summary",
        "questions": [
          {
            "question_asked": "string",
            "user_response": "string", 
            "response_quality": "excellent|good|average|poor",
            "ideal_answer": "string",
            "improvement_suggestions": "string",
            "emotions_displayed": "string",
            "score": number
          }
        ]
      }
      
      Scoring Guidelines:
      - Overall Score: Response quality, relevance, completeness (0-100)
      - Confidence Score: Based on emotions and speech patterns (0-100)  
      - Communication Score: Clarity, articulation, structure (0-100)
      - Technical Score: Knowledge and problem-solving ability (0-100)
      - Cultural Fit Score: Alignment with role requirements (0-100)
      
      Provide constructive feedback focusing on specific improvements.
      ${jobPosition ? `Consider this is for a ${jobPosition} role.` : ''}
      
      Transcript:
      ${transcriptContent}
      
      Emotion Data:
      ${emotionContent}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: prompt,
      config: {
        temperature: 0.2,
        maxOutputTokens: 3000,
        systemInstruction: "You are an expert interview coach and HR professional with 15+ years of experience. You provide detailed, constructive feedback that helps candidates improve. You must respond with valid JSON only, no additional text, markdown formatting, or code blocks. The response must be parseable JSON."
      }
    });

    const analysis = response.text?.trim();
    if (!analysis) {
      throw new Error('No analysis generated');
    }

    const interviewId = Date.now().toString();
    const reportPath = path.join(process.cwd(), 'public', `${interviewId}.json`);
    fs.writeFileSync(reportPath, analysis);

    console.log('Raw analysis:', analysis);  // Log the raw analysis for debugging

    let analysisData = cleanAndParseJSON(analysis);
    if (!analysisData) {
      console.error('Error parsing JSON:', analysis);
      throw new Error('Failed to parse analysis as JSON');
    }

    return res.status(200).json({ ...analysisData, interviewId });
  } catch (error) {
    console.error('Error in analysis:', error);
    return res.status(500).json({ error: 'Error in analysis', details: error instanceof Error ? error.message : 'Unknown error' });
  }
}