'use server';

import {
  tailorResumeToJob,
  TailorResumeToJobInput,
} from '@/ai/flows/tailor-resume-to-job';

export async function generateRefinedDocuments(input: TailorResumeToJobInput) {
  try {
    const result = await tailorResumeToJob(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateRefinedDocuments:', error);
    return {
      success: false,
      error: 'Failed to generate documents. Please try again.',
    };
  }
}
