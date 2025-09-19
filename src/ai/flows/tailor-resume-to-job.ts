// tailor-resume-to-job.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for tailoring a resume to a specific job description.
 *
 * - tailorResumeToJob - A function that takes a job description, resume, and optional cover letter, and returns a tailored resume and cover letter.
 * - TailorResumeToJobInput - The input type for the tailorResumeTo-Job function.
 * - TailorResumeToJobOutput - The return type for the tailorResumeToJob function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TailorResumeToJobInputSchema = z.object({
  jobDescription: z.string().describe('The job description provided by the company.'),
  resume: z.string().describe('The candidate’s existing resume.'),
  coverLetter: z.string().optional().describe('The candidate’s existing cover letter (optional).'),
  companyName: z.string().optional().describe('The name of the company.')
});

export type TailorResumeToJobInput = z.infer<typeof TailorResumeToJobInputSchema>;

const ResumeSectionSchema = z.object({
  title: z.string(),
  content: z.string(),
});

const StructuredResumeSchema = z.object({
  name: z.string(),
  contact: z.object({
    email: z.string().optional(),
    phone: z.string().optional(),
    linkedin: z.string().optional(),
    website: z.string().optional(),
  }),
  summary: z.string(),
  sections: z.array(ResumeSectionSchema),
});

const TailorResumeToJobOutputSchema = z.object({
  companyName: z.string().describe("The company from the job description or user input"),
  updatedResume: z.string().describe('The updated resume tailored to the job description (in plain text for ATS).'),
  updatedCoverLetter: z.string().describe('The updated cover letter tailored to the job description.'),
  structuredResume: StructuredResumeSchema.describe('The updated resume in a structured format for aesthetic display.'),
  atsScore: z.number().describe('The ATS score from 0 to 100.'),
  atsAnalysis: z.string().describe('A brief analysis of the resume against the job description.'),
  createdDate: z.string().describe("The date/time the resume was generated"),
  appliedDate: z.string().nullable().describe("The date/time the user says they applied (if available, otherwise null)"),
  recruiterResponse: z.enum(["Pending", "Called Back", "Rejected"]).describe("Default to 'Pending'"),
});

export type TailorResumeToJobOutput = z.infer<typeof TailorResumeToJobOutputSchema>;

export async function tailorResumeToJob(input: TailorResumeToJobInput): Promise<TailorResumeToJobOutput> {
  const result = await tailorResumeToJobFlow({...input, createdDate: new Date().toISOString()});
  return result;
}

const tailorResumeToJobPrompt = ai.definePrompt({
  name: 'tailorResumeToJobPrompt',
  input: {schema: TailorResumeToJobInputSchema.extend({ createdDate: z.string() })},
  output: {schema: TailorResumeToJobOutputSchema},
  prompt: `You are an expert resume optimizer and ATS scoring assistant.
You will take the candidate’s resume, cover letter, and a given job description, then:

1. Customize and optimize the resume and cover letter to align with the job description.
2. Provide an ATS compatibility score (0–100) based on keyword matching, role fit, and clarity.
3. Save the following information into Firestore:
   - companyName: The company from the job description or user input
   - updatedResume: The optimized resume text
   - updatedCoverLetter: The optimized cover letter text
   - atsScore: ATS score you calculated
   - createdDate: The date/time the resume was generated
   - appliedDate: The date/time the user says they applied (if available, otherwise null)
   - recruiterResponse: "Pending", "Called Back", or "Rejected" (default = "Pending")

RULES:
- Do not invent new experiences or fake skills.
- Only optimize and reorganize based on the user’s actual content.
- Keep formatting clean and professional.
- Return a Firestore-ready JSON object with all fields filled.

INPUTS:
1. Job description (JD) provided by the company: {{{jobDescription}}}
2. Candidate’s existing resume: {{{resume}}}
3. Candidate’s existing cover letter (if available): {{{coverLetter}}}
4. Company name (if available): {{{companyName}}}
5. Created Date: {{{createdDate}}}

OUTPUT:
Return JSON in the following format:

{
  "companyName": "...",
  "updatedResume": "...",
  "updatedCoverLetter": "...",
  "atsScore": 85,
  "createdDate": "YYYY-MM-DD",
  "appliedDate": "YYYY-MM-DD or null",
  "recruiterResponse": "Pending",
  "structuredResume": { ... },
  "atsAnalysis": "..."
}

Ensure that you return all fields in the correct format. If there is no cover letter provided, create one from scratch. If there is no company name, extract it from the job description. Make sure the output is well-formatted and ready to copy-paste.
`,
});

const tailorResumeToJobFlow = ai.defineFlow(
  {
    name: 'tailorResumeToJobFlow',
    inputSchema: TailorResumeToJobInputSchema.extend({ createdDate: z.string() }),
    outputSchema: TailorResumeToJobOutputSchema,
  },
  async input => {
    const {output} = await tailorResumeToJobPrompt(input);
    return output!;
  }
);
