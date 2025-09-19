'use client';

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { ReframerForm } from '@/components/app/reframer-form';
import { OutputDisplay } from '@/components/app/output-display';
import { generateRefinedDocuments, saveRefinedDocuments } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { TailorResumeToJobOutput } from '@/ai/flows/tailor-resume-to-job';

type FormValues = {
  jobDescription: string;
  resume: string;
  coverLetter?: string;
  companyName: string;
};

export default function Home() {
  const [output, setOutput] = useState<TailorResumeToJobOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [lastFormValues, setLastFormValues] = useState<FormValues | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = async (values: FormValues) => {
    setLoading(true);
    setOutput(null);
    setIsSaved(false);
    setLastFormValues(values);

    const result = await generateRefinedDocuments(values);

    setLoading(false);

    if (result.success && result.data) {
      setOutput(result.data);
      toast({
        title: 'Success!',
        description: 'Your documents have been refined.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description:
          result.error ||
          'Could not generate documents. Please try again later.',
      });
    }
  };

  const handleSave = async () => {
    if (!output) return;

    // We don't need to save the structured resume to the database.
    const { structuredResume, ...documentsToSave } = output;

    const result = await saveRefinedDocuments(documentsToSave);

    if (result.success) {
      setIsSaved(true);
      toast({
        title: 'Saved!',
        description: 'Your documents have been saved to the database.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description:
          result.error || 'Could not save documents. Please try again.',
      });
    }
  };

  const handleRegenerate = async () => {
    if (lastFormValues) {
      await handleFormSubmit(lastFormValues);
    }
  };


  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="w-full">
            <ReframerForm onSubmit={handleFormSubmit} isSubmitting={loading} />
          </div>
          <div className="w-full sticky top-8">
            <OutputDisplay
              output={output}
              loading={loading}
              isSaved={isSaved}
              onSave={handleSave}
              onRegenerate={handleRegenerate}
            />
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        Built with Firebase Genkit and Next.js
      </footer>
    </div>
  );
}
