'use client';

import { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Copy, Download, FileText, Loader2, Save, RefreshCw, CheckCircle, Star, FileDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { TailorResumeToJobOutput } from '@/ai/flows/tailor-resume-to-job';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface OutputDisplayProps {
  output: TailorResumeToJobOutput | null;
  loading: boolean;
  isSaved: boolean;
  onSave: () => void;
  onRegenerate: () => void;
}

export function OutputDisplay({
  output,
  loading,
  isSaved,
  onSave,
  onRegenerate,
}: OutputDisplayProps) {
  const { toast } = useToast();
  const aestheticResumeRef = useRef<HTMLDivElement>(null);
  const aestheticCoverLetterRef = useRef<HTMLDivElement>(null);

  const handleCopy = (text: string, documentType: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: 'Copied to clipboard',
        description: `Your ${documentType} has been copied.`,
      });
    });
  };

  const handleDownloadTxt = (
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
  
  const handleDownloadPdf = async (element: HTMLElement | null, filename: string, documentType: string) => {
    if (!element) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not find the content to download.',
      });
      return;
    }

    toast({
        title: 'Generating PDF...',
        description: `Your ${documentType} will be downloaded shortly.`,
    });

    try {
        const canvas = await html2canvas(element, {
            scale: 2, 
            useCORS: true,
            backgroundColor: '#ffffff'
        });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(filename);
    } catch (error) {
         toast({
            variant: 'destructive',
            title: 'PDF Generation Failed',
            description: 'An error occurred while generating the PDF.',
        });
        console.error("PDF generation error:", error)
    }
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
    <>
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Actions</CardTitle>
          <CardDescription>
            Save the generated documents or regenerate them with the same input.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button onClick={onSave} disabled={isSaved}>
            {isSaved ? <CheckCircle className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
            {isSaved ? 'Saved' : 'Save'}
          </Button>
          <Button variant="outline" onClick={onRegenerate}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Regenerate
          </Button>
        </CardContent>
      </Card>
      <Tabs defaultValue="resume-aesthetic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="resume-aesthetic">Aesthetic Resume</TabsTrigger>
          <TabsTrigger value="cover-letter">Aesthetic Cover Letter</TabsTrigger>
          <TabsTrigger value="resume-ats">ATS Resume</TabsTrigger>
        </TabsList>
        <TabsContent value="resume-aesthetic">
          <Card>
            <CardHeader>
              <div className="flex flex-row items-center justify-between">
                <CardTitle>Aesthetic Resume View</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadPdf(aestheticResumeRef.current, 'resume.pdf', 'resume')}
                  >
                    <FileDown className="mr-2 h-4 w-4" /> Download PDF
                  </Button>
              </div>
              <CardDescription>A visually formatted version of your resume, inspired by your design.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[550px] w-full rounded-md border">
                <div ref={aestheticResumeRef} className="p-8 bg-white text-black font-serif">
                  <div className="space-y-8">
                      <div className="text-left">
                          <h1 className="text-4xl font-bold tracking-tight">{structuredResume.name}</h1>
                          <p className="text-md mt-2">Service Experience Designer | Human-Centred Design | CX & UX Strategy</p>
                          <div className="flex items-center gap-x-4 mt-4 text-xs text-gray-600">
                              {structuredResume.contact.email && <a href={`mailto:${structuredResume.contact.email}`} className="flex items-center gap-1 hover:text-primary">{structuredResume.contact.email}</a>}
                              {structuredResume.contact.phone && <span className="flex items-center gap-1">{structuredResume.contact.phone}</span>}
                              {structuredResume.contact.linkedin && <a href={structuredResume.contact.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-primary">LinkedIn</a>}
                              {structuredResume.contact.website && <a href={structuredResume.contact.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary">Portfolio</a>}
                          </div>
                      </div>

                      <div>
                          <h2 className="text-xl font-bold border-b-2 border-black pb-1 mb-3">Professional Summary</h2>
                          <p className="text-sm leading-relaxed">{structuredResume.summary}</p>
                      </div>

                      {structuredResume.sections.map((section, index) => (
                        <div key={index}>
                          <h2 className="text-xl font-bold border-b-2 border-black pb-1 mb-3">{section.title}</h2>
                          <div className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: section.content.replace(/\n/g, '<br />').replace(/•/g, '<span class="mr-2">•</span>') }} />
                        </div>
                      ))}
                    </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="cover-letter">
          <Card>
            <CardHeader>
              <div className="flex flex-row items-center justify-between">
                <CardTitle>Aesthetic Cover Letter</CardTitle>
                <div className="flex gap-2">
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadPdf(aestheticCoverLetterRef.current, 'cover_letter.pdf', 'cover letter')}
                    >
                      <FileDown className="mr-2 h-4 w-4" /> Download PDF
                    </Button>
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(updatedCoverLetter!, 'cover letter')}
                    >
                      <Copy className="mr-2 h-4 w-4" /> Copy
                    </Button>
                </div>
              </div>
              <CardDescription>A visually formatted version of your cover letter.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[550px] w-full rounded-md border">
                <div ref={aestheticCoverLetterRef} className="p-8 bg-white text-black font-serif">
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed">
                    {updatedCoverLetter}
                  </pre>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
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
                      handleDownloadTxt(updatedResume!, 'resume.txt', 'resume')
                    }
                  >
                    <Download className="mr-2 h-4 w-4" /> Download TXT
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
                <pre className="whitespace-pre-wrap text-sm font-mono">
                  {updatedResume}
                </pre>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
