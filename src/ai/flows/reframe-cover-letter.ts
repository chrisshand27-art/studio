// src/ai/flows/reframe-cover-letter.ts
'use server';

/**
 * @fileOverview Reframes a cover letter based on a job description.
 *
 * - reframeCoverLetter - A function that reframes the cover letter.
 * - ReframeCoverLetterInput - The input type for the reframeCoverLetter function.
 * - ReframeCoverLetterOutput - The return type for the reframeCoverLetter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReframeCoverLetterInputSchema = z.object({
  jobDescription: z
    .string()
    .describe('The job description provided by the company.'),
  coverLetter: z.string().describe('The candidate’s existing cover letter.'),
});
export type ReframeCoverLetterInput = z.infer<typeof ReframeCoverLetterInputSchema>;

const ReframeCoverLetterOutputSchema = z.object({
  reframedCoverLetter: z
    .string()
    .describe('The updated cover letter reframed for the job description.'),
});
export type ReframeCoverLetterOutput = z.infer<typeof ReframeCoverLetterOutputSchema>;

export async function reframeCoverLetter(input: ReframeCoverLetterInput): Promise<ReframeCoverLetterOutput> {
  return reframeCoverLetterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reframeCoverLetterPrompt',
  input: {schema: ReframeCoverLetterInputSchema},
  output: {schema: ReframeCoverLetterOutputSchema},
  prompt: `You are an expert career coach and professional resume writer.
Your task is to customize and update a candidate’s cover letter to match a given job description.

Instructions:
- Analyze the job description and identify the key skills, experiences, and keywords required.
- Reframe the cover letter to directly address the company and role, showing enthusiasm and alignment with the company’s values.
- Do not invent fake experiences or qualifications. Reorganize or rephrase existing content instead.
- Maintain a professional and concise tone.
- Optimize the language with industry-specific keywords to improve ATS (Applicant Tracking System) compatibility.

Job Description:
{{{jobDescription}}}

Cover Letter:
{{{coverLetter}}}

Reframed Cover Letter:
`, // Keep the prompt at the end
});

const reframeCoverLetterFlow = ai.defineFlow(
  {
    name: 'reframeCoverLetterFlow',
    inputSchema: ReframeCoverLetterInputSchema,
    outputSchema: ReframeCoverLetterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
