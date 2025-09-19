'use client';

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { ReframerForm } from '@/components/app/reframer-form';
import { OutputDisplay } from '@/components/app/output-display';
import { generateRefinedDocuments } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

type OutputState = {
  updatedResume?: string;
  updatedCoverLetter?: string;
};

type FormValues = {
  jobDescription: string;
  resume: string;
  coverLetter?: string;
};

export default function Home() {
  const [output, setOutput] = useState<OutputState>({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleFormSubmit = async (values: FormValues) => {
    setLoading(true);
    setOutput({});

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
              updatedResume={output.updatedResume}
              updatedCoverLetter={output.updatedCoverLetter}
              loading={loading}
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
