import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Search, Loader2 } from 'lucide-react';

interface QuestionInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
}

export const QuestionInput = ({ onSubmit, isLoading }: QuestionInputProps) => {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && !isLoading) {
      onSubmit(question);
    }
  };

  const exampleQuestions = [
    "What is the average rainfall in Maharashtra?",
    "Which crops are most commonly grown in Punjab?",
    "What are the soil characteristics in Kerala?"
  ];

  return (
    <div className="w-full space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about Indian agriculture, rainfall, crops, or soil data..."
            className="min-h-[120px] resize-none pr-12 bg-card border-2 transition-all focus:shadow-lg"
            disabled={isLoading}
          />
          <Search className="absolute right-4 top-4 h-5 w-5 text-muted-foreground" />
        </div>
        
        <Button 
          type="submit" 
          className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all shadow-md hover:shadow-lg"
          disabled={isLoading || !question.trim()}
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Analyzing data...
            </>
          ) : (
            <>
              <Search className="mr-2 h-5 w-5" />
              Ask Question
            </>
          )}
        </Button>
      </form>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground font-medium">Try these examples:</p>
        <div className="flex flex-wrap gap-2">
          {exampleQuestions.map((example, idx) => (
            <button
              key={idx}
              onClick={() => !isLoading && setQuestion(example)}
              disabled={isLoading}
              className="text-xs px-3 py-2 rounded-lg bg-muted hover:bg-accent hover:text-accent-foreground transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-border"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
