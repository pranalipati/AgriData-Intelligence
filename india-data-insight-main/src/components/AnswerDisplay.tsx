import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { DataVisualization } from './DataVisualization';

interface Source {
  name: string;
  source: string;
  success: boolean;
}

interface AnswerDisplayProps {
  question: string;
  answer: string;
  sources: Source[];
  rawData?: Array<{
    source: string;
    sourceName: string;
    success: boolean;
    data: any;
  }>;
}

export const AnswerDisplay = ({ question, answer, sources, rawData }: AnswerDisplayProps) => {
  return (
    <div className="w-full space-y-6 animate-in fade-in-50 duration-500">
      <Card className="p-6 bg-card shadow-lg border-2">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <FileText className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-foreground mb-2">Question</h3>
              <p className="text-muted-foreground">{question}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-card shadow-lg border-2">
        <div className="space-y-4">
          <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-primary" />
            Answer
          </h3>
          <div className="prose prose-sm max-w-none text-foreground">
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-4 leading-relaxed text-foreground">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-2">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-2">{children}</ol>,
                li: ({ children }) => <li className="text-foreground">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
                h3: ({ children }) => <h3 className="text-lg font-semibold mt-4 mb-2 text-foreground">{children}</h3>,
                h4: ({ children }) => <h4 className="text-base font-semibold mt-3 mb-2 text-foreground">{children}</h4>,
              }}
            >
              {answer}
            </ReactMarkdown>
          </div>
        </div>
      </Card>

      {rawData && rawData.length > 0 && (
        <DataVisualization rawData={rawData} />
      )}

      <Card className="p-6 bg-card shadow-lg border-2">
        <div className="space-y-4">
          <h3 className="font-semibold text-lg text-foreground mb-4">Data Sources</h3>
          <div className="space-y-3">
            {sources.map((source, idx) => (
              <div 
                key={idx} 
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border transition-all hover:bg-muted"
              >
                {source.success ? (
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{source.name}</p>
                  <Badge 
                    variant={source.success ? "default" : "destructive"}
                    className="mt-2"
                  >
                    {source.success ? 'Data Retrieved' : 'Failed to Retrieve'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Traceability Note:</strong> All data points in the answer above are derived from 
              the listed government data sources. Each claim is traceable to specific datasets from the 
              Ministry of Agriculture & Farmers Welfare and India Meteorological Department.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
