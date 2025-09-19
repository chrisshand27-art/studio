'use server';

/**
 * @fileOverview A flow to optimize a resume for Applicant Tracking Systems (ATS).
 *
 * - optimizeForATS - A function that takes a job description and resume, and returns an ATS-optimized resume.
 * - OptimizeForATSInput - The input type for the optimizeForATS function.
 * - OptimizeForATSOutput - The return type for the optimizeForATS function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeForATSInputSchema = z.object({
  jobDescription: z
    .string()
    .describe('The job description to optimize the resume for.'),
  resume: z.string().describe('The candidate’s existing resume.'),
});
export type OptimizeForATSInput = z.infer<typeof OptimizeForATSInputSchema>;

const OptimizeForATSOutputSchema = z.object({
  optimizedResume: z.string().describe('The ATS-optimized resume.'),
});
export type OptimizeForATSOutput = z.infer<typeof OptimizeForATSOutputSchema>;

export async function optimizeForATS(input: OptimizeForATSInput): Promise<OptimizeForATSOutput> {
  return optimizeForATSFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeForATSPrompt',
  input: {schema: OptimizeForATSInputSchema},
  output: {schema: OptimizeForATSOutputSchema},
  prompt: `You are an expert resume writer specializing in optimizing resumes for Applicant Tracking Systems (ATS).

  Your task is to update the candidate’s resume to be ATS-compatible, based on the job description provided.

  Analyze the job description and identify the key skills, experiences, and keywords required.
  Tailor the resume to highlight the candidate’s relevant skills, achievements, and experiences that align with the job description.
  Optimize the language with industry-specific keywords to improve ATS compatibility.
  Maintain a professional and concise tone.
  Do not invent fake experiences or qualifications. Reorganize or rephrase existing content instead.

  Job Description:
  {{jobDescription}}

  Resume:
  {{resume}}

  Output the optimized resume.
  `,
});

const optimizeForATSFlow = ai.defineFlow(
  {
    name: 'optimizeForATSFlow',
    inputSchema: OptimizeForATSInputSchema,
    outputSchema: OptimizeForATSOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
