// tailor-resume-to-job.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for tailoring a resume to a specific job description.
 *
 * - tailorResumeToJob - A function that takes a job description, resume, and optional cover letter, and returns a tailored resume and cover letter.
 * - TailorResumeToJobInput - The input type for the tailorResumeToJob function.
 * - TailorResumeToJobOutput - The return type for the tailorResumeToJob function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TailorResumeToJobInputSchema = z.object({
  jobDescription: z.string().describe('The job description provided by the company.'),
  resume: z.string().describe('The candidate’s existing resume.'),
  coverLetter: z.string().optional().describe('The candidate’s existing cover letter (optional).'),
});

export type TailorResumeToJobInput = z.infer<typeof TailorResumeToJobInputSchema>;

const TailorResumeToJobOutputSchema = z.object({
  updatedResume: z.string().describe('The updated resume tailored to the job description.'),
  updatedCoverLetter: z.string().describe('The updated cover letter tailored to the job description.'),
});

export type TailorResumeToJobOutput = z.infer<typeof TailorResumeToJobOutputSchema>;

export async function tailorResumeToJob(input: TailorResumeToJobInput): Promise<TailorResumeToJobOutput> {
  return tailorResumeToJobFlow(input);
}

const tailorResumeToJobPrompt = ai.definePrompt({
  name: 'tailorResumeToJobPrompt',
  input: {schema: TailorResumeToJobInputSchema},
  output: {schema: TailorResumeToJobOutputSchema},
  prompt: `You are an expert career coach and professional resume writer.
Your task is to customize and update a candidate’s resume and cover letter to match a given job description.

INPUTS:
1. Job description (JD) provided by the company: {{{jobDescription}}}
2. Candidate’s existing resume: {{{resume}}}
3. Candidate’s existing cover letter (if available): {{{coverLetter}}}

INSTRUCTIONS:
- Analyze the job description and identify the key skills, experiences, and keywords required.
- Tailor the resume to highlight the candidate’s relevant skills, achievements, and experiences that align with the JD.
- Optimize the language with industry-specific keywords to improve ATS (Applicant Tracking System) compatibility.
- Maintain a professional and concise tone.
- For the cover letter, reframe it to directly address the company and role, showing enthusiasm and alignment with the company’s values.
- Do not invent fake experiences or qualifications. Reorganize or rephrase existing content instead.

OUTPUT:
1. Updated Resume (ready-to-use).
2. Updated Cover Letter (ready-to-use).

Ensure that you return both the updated resume and cover letter in the correct format.  If there is no cover letter provided, create one from scratch.  Make sure the output is well-formatted and ready to copy-paste.

Resume:
{{#safeValue updatedResume}}
Cover Letter:
{{#safeValue updatedCoverLetter}}
{{/safeValue}}`,
});

const tailorResumeToJobFlow = ai.defineFlow(
  {
    name: 'tailorResumeToJobFlow',
    inputSchema: TailorResumeToJobInputSchema,
    outputSchema: TailorResumeToJobOutputSchema,
  },
  async input => {
    const {output} = await tailorResumeToJobPrompt(input);
    return output!;
  }
);
