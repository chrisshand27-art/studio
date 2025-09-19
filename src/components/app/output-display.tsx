'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Copy, Download, FileText, Loader2, Mail, Phone, Linkedin, Link as LinkIcon, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { TailorResumeToJobOutput } from '@/ai/flows/tailor-resume-to-job';

interface OutputDisplayProps {
  output: TailorResumeToJobOutput | null;
  loading: boolean;
}

export function OutputDisplay({
  output,
  loading,
}: OutputDisplayProps) {
  const { toast } = useToast();

  const handleCopy = (text: string, documentType: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: 'Copied to clipboard',
        description: `Your ${documentType} has been copied.`,
      });
    });
  };

  const handleDownload = (
    text: string,
    filename: string,
    documentType: string
  ) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: 'Download Started',
      description: `Your ${documentType} is downloading.`,
    });
  };

  if (loading) {
    return (
      <Card className="h-full flex flex-col items-center justify-center min-h-[600px]">
        <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground">Refining your documents...</p>
          <p className="text-sm text-muted-foreground">
            This may take a moment. Please wait.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!output) {
    return (
      <Card className="h-full flex flex-col items-center justify-center min-h-[600px] bg-secondary/50 border-dashed">
        <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
          <FileText className="h-12 w-12 text-muted-foreground" />
          <h3 className="text-xl font-semibold">
            Your tailored documents will appear here
          </h3>
          <p className="text-muted-foreground">
            Fill out the form on the left to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { updatedResume, updatedCoverLetter, structuredResume, atsScore, atsAnalysis } = output;

  return (
    <Tabs defaultValue="resume-ats" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="resume-ats">ATS Resume</TabsTrigger>
        <TabsTrigger value="resume-aesthetic">Aesthetic View</TabsTrigger>
        <TabsTrigger value="cover-letter">Cover Letter</TabsTrigger>
      </TabsList>
      <TabsContent value="resume-ats">
        <Card>
          <CardHeader>
            <div className="flex flex-row items-center justify-between">
              <CardTitle>ATS-Optimized Resume</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(updatedResume!, 'resume')}
                >
                  <Copy className="mr-2 h-4 w-4" /> Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleDownload(updatedResume!, 'resume.txt', 'resume')
                  }
                >
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
              </div>
            </div>
             <CardDescription>
              This plain-text version is optimized for Applicant Tracking Systems.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="text-yellow-500" /> ATS Match Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="text-4xl font-bold text-primary">{atsScore}</div>
                    <div className="w-full">
                       <Progress value={atsScore} className="w-full" />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{atsAnalysis}</p>
              </CardContent>
            </Card>
            <ScrollArea className="h-[400px] w-full rounded-md border p-4">
              <pre className="whitespace-pre-wrap text-sm font-code">
                {updatedResume}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>
       <TabsContent value="resume-aesthetic">
        <Card>
          <CardHeader>
            <CardTitle>Aesthetic Resume View</CardTitle>
             <CardDescription>A visually formatted version of your resume.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[550px] w-full rounded-md border p-6">
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-bold tracking-tight">{structuredResume.name}</h2>
                  <div className="flex justify-center items-center gap-4 mt-2 text-sm text-muted-foreground">
                    {structuredResume.contact.email && <a href={`mailto:${structuredResume.contact.email}`} className="flex items-center gap-1 hover:text-primary"><Mail className="h-4 w-4" /> {structuredResume.contact.email}</a>}
                    {structuredResume.contact.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {structuredResume.contact.phone}</span>}
                    {structuredResume.contact.linkedin && <a href={structuredResume.contact.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><Linkedin className="h-4 w-4" /> LinkedIn</a>}
                     {structuredResume.contact.website && <a href={structuredResume.contact.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><LinkIcon className="h-4 w-4" /> Website</a>}
                  </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold border-b pb-1 mb-2">Summary</h3>
                    <p className="text-sm">{structuredResume.summary}</p>
                </div>

                {structuredResume.sections.map((section, index) => (
                  <div key={index}>
                    <h3 className="text-lg font-semibold border-b pb-1 mb-2">{section.title}</h3>
                    <div className="whitespace-pre-wrap text-sm" dangerouslySetInnerHTML={{ __html: section.content.replace(/\n/g, '<br />') }} />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="cover-letter">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Cover Letter</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(updatedCoverLetter!, 'cover letter')}
              >
                <Copy className="mr-2 h-4 w-4" /> Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleDownload(
                    updatedCoverLetter!,
                    'cover_letter.txt',
                    'cover letter'
                  )
                }
              >
                <Download className="mr-2 h-4 w-4" /> Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[550px] w-full rounded-md border p-4">
              <pre className="whitespace-pre-wrap text-sm font-code">
                {updatedCoverLetter}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
