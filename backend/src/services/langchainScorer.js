import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
export const getMatchScore = async (resumeText, jobDesc) => {
    const model = new ChatOpenAI({
        modelName: "gpt-4o-mini", // Or "gemini-1.5-flash" [cite: 137]
        temperature: 0
    });
    const template = `
    You are an expert recruiter. Compare the candidate's resume with the job description.
    Resume: {resume}
    Job Description: {job}
    
    Provide a match score between 0 and 100 based on skill alignment, experience, and keywords. [cite: 71, 72, 73]
    Return ONLY a JSON object: {{ "score": number, "explanation": "string" }}
  `;
    const prompt = PromptTemplate.fromTemplate(template);
    const chain = prompt.pipe(model);
    const result = await chain.invoke({ resume: resumeText, job: jobDesc });
    // In production, use a StructuredOutputParser, but for simplicity:
    return JSON.parse(result.content);
};
//# sourceMappingURL=langchainScorer.js.map