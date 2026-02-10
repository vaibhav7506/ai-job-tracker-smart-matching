import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

export const calculateMatchScore = async (resumeText: string, jobDescription: string) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'your_key_here') {
    console.error("OPENAI_API_KEY is missing or invalid. Set it in .env or environment variables.");
    return { score: 0, explanation: "OpenAI API key not configured. Add OPENAI_API_KEY to your environment." };
  }

  const model = new ChatOpenAI({ 
    modelName: "gpt-4o-mini", 
    temperature: 0,
    apiKey,
  });

  const template = `
    You are an AI career coach. Compare the following resume and job description.
    Resume: {resume}
    Job Description: {job}
    
    Return ONLY a JSON object with:
    1. "score": A number 0-100.
    2. "explanation": A 1-sentence reason.
  `;

  const prompt = PromptTemplate.fromTemplate(template);
  // Use a simple chain for reliability
  const chain = prompt.pipe(model);

  try {
    const response = await chain.invoke({ resume: resumeText, job: jobDescription });
    // Parse the string response into a JSON object
    const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
    return JSON.parse(content);
  } catch (error) {
    console.error("Scoring Error:", error);
    return { score: 0, explanation: "Error calculating score" };
  }
};