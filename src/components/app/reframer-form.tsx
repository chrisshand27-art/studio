'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Wand2, Loader2 } from 'lucide-react';

const formSchema = z.object({
  companyName: z.string().min(1, {
    message: 'Company name is required.',
  }),
  jobDescription: z.string().min(50, {
    message: 'Job description must be at least 50 characters.',
  }),
  resume: z.string().min(50, {
    message: 'Resume text must be at least 50 characters.',
  }),
  coverLetter: z.string().optional(),
});

type ReframerFormValues = z.infer<typeof formSchema>;

interface ReframerFormProps {
  onSubmit: (data: ReframerFormValues) => Promise<void>;
  isSubmitting: boolean;
}

export function ReframerForm({ onSubmit, isSubmitting }: ReframerFormProps) {
  const form = useForm<ReframerFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: '',
      jobDescription: '',
      resume: '',
      coverLetter: '',
    },
    mode: 'onChange'
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Information</CardTitle>
        <CardDescription>
          Paste your details below. The more context you provide, the better the
          results.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
             <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Google" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="jobDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste the full job description here..."
                      className="min-h-[150px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="resume"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Resume</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste your current resume text here..."
                      className="min-h-[150px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="coverLetter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Cover Letter (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste your current cover letter, or leave blank to generate a new one."
                      className="min-h-[150px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    If you provide a cover letter, it will be reframed.
                    Otherwise, one will be created for you.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              disabled={isSubmitting || !form.formState.isValid}
              className="w-full"
            >
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Refine Documents
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}