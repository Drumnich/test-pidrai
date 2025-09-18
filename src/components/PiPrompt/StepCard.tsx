import React from "react";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink } from "lucide-react";
import ToolIcon from "./ToolIcon";

interface StepCardProps {
  stepNumber: number;
  title: string;
  description?: string;
  prompt: string;
  toolName?: string;
  toolUrl?: string;
  outcome?: string;
  onCopy: () => void;
  onOpenTool?: () => void;
}

const StepCard: React.FC<StepCardProps> = ({
  stepNumber,
  title,
  description,
  prompt,
  toolName,
  toolUrl,
  outcome,
  onCopy,
  onOpenTool,
}) => {
  return (
    <article className="card-cosmic p-5">
      <header className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
            {stepNumber}
          </div>
          <h3 className="text-base font-semibold text-white">{title}</h3>
        </div>
        {toolName && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ToolIcon name={toolName} className="h-4 w-4 text-primary" />
            <span className="truncate max-w-[160px]" title={toolName}>{toolName}</span>
          </div>
        )}
      </header>

      {description && (
        <p className="text-sm text-muted-foreground mb-3">{description}</p>
      )}

      <div className="rounded-lg bg-muted/40 border border-border p-3">
        <p className="text-sm text-foreground whitespace-pre-wrap">{prompt}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onCopy}
          aria-label="Copy prompt"
          className="border-primary/30 text-foreground hover:bg-primary/10"
        >
          <Copy className="h-4 w-4 mr-1" /> Copy prompt
        </Button>

        {toolUrl && (
          <Button
            size="sm"
            className="btn-cosmic px-4 py-2"
            onClick={onOpenTool}
            aria-label={`Take me to ${toolName ?? 'tool'}`}
          >
            <ExternalLink className="h-4 w-4 mr-1" /> Take Me
          </Button>
        )}

        {toolUrl && (
          <a
            href={toolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary underline underline-offset-2 hover:text-primary/80"
            aria-label={`Visit ${toolName ?? 'tool'} website`}
            title={`Visit ${toolName ?? 'tool'} website`}
          >
            {toolName ? `${toolName} website` : 'Visit tool'}
          </a>
        )}

        {outcome && (
          <span className="ml-auto text-xs text-muted-foreground">{outcome}</span>
        )}
      </div>
    </article>
  );
};

export default StepCard;
