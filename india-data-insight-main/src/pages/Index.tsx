import { useState } from 'react';
import { QuestionInput } from '@/components/QuestionInput';
import { AnswerDisplay } from '@/components/AnswerDisplay';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Sprout, Database } from 'lucide-react';

interface QueryResult {
  question: string;
  answer: string;
  sources: Array<{
    name: string;
    source: string;
    success: boolean;
  }>;
  rawData?: Array<{
    source: string;
    sourceName: string;
    success: boolean;
    data: any;
  }>;
}

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QueryResult | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (question: string) => {
    setIsLoading(true);
    setResult(null);

    try {
      console.log('Submitting question:', question);
      
      const { data, error } = await supabase.functions.invoke('intelligent-query', {
        body: { question }
      });

      if (error) {
        console.error('Function error:', error);
        throw error;
      }

      console.log('Response received:', data);

      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data);
      
      toast({
        title: "Answer generated!",
        description: "The AI has analyzed the data and generated your answer.",
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process your question. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Sprout className="h-12 w-12 text-primary" />
              <Database className="h-6 w-6 text-secondary absolute -bottom-1 -right-1 bg-background rounded-full p-1" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            AgriData Intelligence
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Ask questions about Indian agriculture data and get AI-powered answers with full source traceability
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border shadow-sm">
              <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm font-medium">Rainfall Data</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border shadow-sm">
              <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm font-medium">Crops Statistics</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border shadow-sm">
              <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm font-medium">Soil Characteristics</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          <div className="bg-card rounded-2xl shadow-xl p-8 border-2">
            <QuestionInput onSubmit={handleSubmit} isLoading={isLoading} />
          </div>

          {result && (
            <AnswerDisplay 
              question={result.question}
              answer={result.answer}
              sources={result.sources}
              rawData={result.rawData}
            />
          )}

          {!result && !isLoading && (
            <div className="text-center py-12 space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                <Database className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                Ready to Explore Agricultural Data
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Our intelligent system integrates data from multiple government sources to provide 
                accurate, traceable answers to your agriculture-related questions.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-muted-foreground space-y-2">
          <p className="font-medium">Data Sources</p>
          <p className="max-w-2xl mx-auto leading-relaxed">
            Ministry of Agriculture & Farmers Welfare • India Meteorological Department • data.gov.in
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
