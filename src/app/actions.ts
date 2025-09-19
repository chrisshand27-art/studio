'use server';

import {
  tailorResumeToJob,
  TailorResumeToJobInput,
  TailorResumeToJobOutput,
} from '@/ai/flows/tailor-resume-to-job';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

export async function generateRefinedDocuments(input: TailorResumeToJobInput) {
  try {
    const result = await tailorResumeToJob(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateRefinedDocuments:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      success: false,
      error: `Failed to generate documents: ${errorMessage}`,
    };
  }
}

export async function saveRefinedDocuments(
  documents: Omit<TailorResumeToJobOutput, 'structuredResume'>
) {
  try {
    // Note: This assumes you have a 'users' collection and want to store documents under the current user.
    // The auth state needs to be handled properly on the server-side if you have complex rules.
    // For this example, we'll assume a top-level 'generated_documents' collection for simplicity.
    await addDoc(collection(db, 'generated_documents'), documents);
    return { success: true };
  } catch (error) {
    console.error('Error saving documents to Firestore:', error);
    return {
      success: false,
      error: 'Failed to save documents. Please try again.',
    };
  }
}
