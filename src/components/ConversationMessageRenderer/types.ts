export interface MessageRendererProps {
  content: string;
  className?: string;
  onOptionSelect?: (option: string) => void;
}

export interface JsonResponse {
  type?: string;
  title?: string;
  message?: string;
  prompt?: string; // For multiple_choice type
  content?: string; // For text type
  options?: Array<string | {
    label: string;
    value: string;
    description?: string;
    action?: string;
  }>;
  sections?: Array<{
    title: string;
    content: string;
    type?: 'info' | 'warning' | 'success' | 'error';
  }>;
}

export interface DraStep {
  name: string;
  tool: string;
  reason: string;
  prompt: string;
  link: string | null;
}