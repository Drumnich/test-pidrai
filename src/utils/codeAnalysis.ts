import { supabase } from '@/integrations/supabase/client';

export type AnalysisItem = { line?: number; message: string; patch?: string };
export interface AnalysisReport {
  errors: AnalysisItem[];
  warnings: AnalysisItem[];
  suggestions: AnalysisItem[];
  refactoredCode: string;
}

export async function analyzeCode(code: string, language?: string): Promise<AnalysisReport> {
  if (!code || !code.trim()) throw new Error('No code provided.');

  const { data, error } = await supabase.functions.invoke('codeAnalysis', {
    body: { code, language },
  });

  if (error) {
    throw new Error(error.message || 'Edge function error');
  }

  const report = (data as any)?.report as AnalysisReport | undefined;
  if (!report) throw new Error('No report returned from analysis.');

  return {
    errors: report.errors ?? [],
    warnings: report.warnings ?? [],
    suggestions: report.suggestions ?? [],
    refactoredCode: report.refactoredCode ?? '',
  };
}

function detectGenerationRequest(prompt: string): boolean {
  const generationKeywords = [
    'create', 'generate', 'build', 'make', 'write',
    'develop', 'implement', 'code', 'start', 'begin',
    'new', 'from scratch', 'initial', 'basic', 'add',
    'design', 'setup', 'initialize', 'bootstrap'
  ];
  
  const generationPhrases = [
    'help me', 'can you', 'please', 'i need', 'i want',
    'show me', 'how to', 'example of', 'template for'
  ];
  
  const codingTerms = [
    'code', 'program', 'function', 'class', 'method',
    'script', 'app', 'application', 'component', 'module',
    'algorithm', 'solution', 'project', 'file', 'tool'
  ];
  
  const lowerPrompt = prompt.toLowerCase();
  
  // Check for generation keywords + coding terms
  const hasGenerationKeyword = generationKeywords.some(keyword => 
    lowerPrompt.includes(keyword)
  );
  
  const hasCodingTerm = codingTerms.some(term => 
    lowerPrompt.includes(term)
  );
  
  const hasGenerationPhrase = generationPhrases.some(phrase => 
    lowerPrompt.includes(phrase)
  );
  
  // More flexible detection: any generation keyword OR phrase with coding terms
  return (hasGenerationKeyword && hasCodingTerm) || 
         (hasGenerationPhrase && hasCodingTerm) ||
         lowerPrompt.includes('from scratch') ||
         lowerPrompt.includes('start over') ||
         lowerPrompt.includes('blank');
}

export async function runAnalysis(params: {
  projectId: string;
  userPrompt: string;
  code: string;
  language?: string;
}) {
  const { projectId, userPrompt, code, language } = params;
  if (!projectId) throw new Error('Missing projectId');
  if (!userPrompt || !userPrompt.trim()) throw new Error('Missing user prompt');
  
  // Allow empty code for generation requests
  const isGenerationRequest = detectGenerationRequest(userPrompt);
  if (!isGenerationRequest && (!code || !code.trim())) {
    throw new Error('No code provided. Please write some code in the editor or ask me to generate code for you (e.g., "Create a simple calculator function").');
  }

  // Generate unique request ID to prevent duplicates
  const requestId = crypto.randomUUID();

  console.log('🔍 runAnalysis starting:', {
    projectId,
    userPromptLength: userPrompt.length,
    codeLength: code.length,
    language,
    requestId,
    timestamp: new Date().toISOString()
  });

  // Check authentication status
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  console.log('🔐 Authentication status:', {
    user: user ? { id: user.id, email: user.email } : null,
    authError: authError?.message,
    hasSession: !!user
  });

  if (!user) {
    console.error('❌ No authenticated user found');
    throw new Error('Authentication required - please log in');
  }

  try {
    console.log('📡 Invoking openai-assistant function...');
    const { data, error } = await supabase.functions.invoke('openai-assistant', {
      body: { projectId, userPrompt, editorCode: code, language, requestId },
    });

    console.log('📡 Edge function response:', {
      hasData: !!data,
      error: error ? {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      } : null,
      dataKeys: data ? Object.keys(data) : [],
      timestamp: new Date().toISOString()
    });

    if (error) {
      console.error('❌ Edge function error:', error);
      throw new Error(`Edge function error: ${error.message || 'Unknown error'}`);
    }

    console.log('✅ runAnalysis completed successfully');
    return data as any; // { report, result }
  } catch (err) {
    console.error('💥 runAnalysis caught error:', {
      error: err,
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
      timestamp: new Date().toISOString()
    });
    throw err;
  }
}
