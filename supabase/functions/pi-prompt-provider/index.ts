import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Tool mapping with direct URLs
const aiToolsMap = {
  'text': {
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    description: 'AI text generation and conversation'
  },
  'research': {
    name: 'Perplexity',
    url: 'https://perplexity.ai',
    description: 'AI-powered research and current information'
  },
  'image': {
    name: 'DALL-E',
    url: 'https://openai.com/dall-e-2',
    description: 'AI image generation'
  },
  'art': {
    name: 'Midjourney',
    url: 'https://midjourney.com',
    description: 'AI art generation'
  },
  'website': {
    name: 'Lovable',
    url: 'https://lovable.dev',
    description: 'AI website creation'
  },
  'application': {
    name: 'Rork',
    url: 'https://rork.com',
    description: 'AI application development'
  },
  'music': {
    name: 'Suno',
    url: 'https://suno.com',
    description: 'AI music generation'
  },
  'presentation': {
    name: 'Gamma',
    url: 'https://gamma.app',
    description: 'AI presentation creation'
  },
  'video': {
    name: 'RunwayML',
    url: 'https://runwayml.com',
    description: 'AI video generation and editing'
  },
  'audio': {
    name: 'Whisper',
    url: 'https://openai.com/research/whisper',
    description: 'AI speech-to-text transcription'
  }
};

// Prompt structures for different AI tools
const promptStructures = {
  'text': {
    format: "Act as [role]. [Context]. [Specific request]. Present findings/output in [format] with [specific requirements].",
    example: "Act as a marketing strategist. Research coffee shop marketing trends for small businesses, focusing on social media strategies and customer retention tactics. Present findings in bullet points with actionable insights."
  },
  'research': {
    format: "Research [topic] focusing on [specific aspects]. Include [requirements] and present in [format].",
    example: "Research sustainable business practices for small restaurants focusing on waste reduction and energy efficiency. Include cost-benefit analysis and present in structured report format."
  },
  'image': {
    format: "[Subject/object] in [style], [composition details], [lighting/mood], [technical specifications], [quality modifiers].",
    example: "A modern coffee shop logo featuring a steaming coffee cup with warm brown and cream colors, minimalist design, clean typography, professional brand identity style, vector graphics suitable for signage and social media."
  },
  'art': {
    format: "[Main subject], [artistic style], [mood/atmosphere], [color palette], [composition], [technical details], [quality modifiers].",
    example: "Cozy coffee shop interior, watercolor painting style, warm and inviting atmosphere, earth tones and warm lighting, wide angle view showing seating area, high detail, masterpiece quality."
  },
  'website': {
    format: "Create a [type] website featuring [main elements], [design style], [specific pages/sections], [functionality requirements], [design specifications].",
    example: "Create a modern bakery website with warm colors, featuring a homepage with hero section showcasing fresh bread, an about section, menu page with categories (breads, pastries, cakes), contact page with location map, and online ordering capability. Use a cozy, artisanal design with high-quality food photography placeholders."
  },
  'application': {
    format: "Build a [type] app with [core features], [user interface requirements], [functionality], [platform specifications], [technical requirements].",
    example: "Build a task management app with project organization, team collaboration features, deadline tracking, progress visualization, clean modern interface, responsive design for web and mobile."
  },
  'music': {
    format: "[Genre/style] music, [instruments], [mood/energy], [tempo], [duration], [specific characteristics], [intended use].",
    example: "Create warm, acoustic background music with gentle guitar and soft percussion, perfect for a cozy bakery atmosphere. 2-minute loop, instrumental only, welcoming and peaceful mood."
  },
  'presentation': {
    format: "Create a [type] presentation about [topic] with [number] slides covering [key points], [design style], [audience considerations], [specific requirements].",
    example: "Create a business presentation about sustainable coffee farming with 10 slides covering environmental impact, farmer benefits, certification processes, and market trends. Use professional design with earth tone colors and compelling visuals."
  },
  'video': {
    format: "[Type of video], [duration], [style/mood], [key visual elements], [action/movement], [technical specifications].",
    example: "Create a 30-second promotional video for a coffee shop, cinematic style with warm lighting, showing coffee being brewed and customers enjoying the atmosphere, smooth camera movements, 1080p quality."
  },
  'audio': {
    format: "Transcribe [audio type] focusing on [accuracy requirements], [format specifications], [special instructions].",
    example: "Transcribe this business meeting recording focusing on key decisions and action items, format as structured notes with timestamps, include speaker identification."
  }
};

function analyzeUserRequest(request: string, previousContext?: string): { tools: string[], intent: string, complexity: 'simple' | 'medium' | 'complex', isRefinement: boolean } {
  const requestLower = request.toLowerCase();
  
  // Detect refinement requests
  const refinementKeywords = ['bigger', 'larger', 'more detailed', 'structured', 'enhance', 'improve', 'better', 'expand', 'refine', 'optimize'];
  const isRefinement = refinementKeywords.some(keyword => requestLower.includes(keyword));
  
  // Keywords for different tools with expanded detection
  const keywords = {
    'website': ['website', 'web', 'site', 'landing page', 'homepage', 'web app', 'online store', 'ecommerce', 'portfolio'],
    'application': ['app', 'application', 'software', 'tool', 'platform', 'system', 'dashboard', 'interface'],
    'image': ['image', 'picture', 'photo', 'graphic', 'visual', 'illustration', 'logo', 'icon', 'design', 'brand'],
    'art': ['art', 'artwork', 'painting', 'drawing', 'artistic', 'creative', 'masterpiece', 'canvas'],
    'music': ['music', 'song', 'audio', 'sound', 'track', 'melody', 'beat', 'tune', 'jingle', 'background music'],
    'video': ['video', 'film', 'movie', 'animation', 'commercial', 'promotional', 'explainer', 'tutorial'],
    'presentation': ['presentation', 'slides', 'deck', 'powerpoint', 'slideshow', 'pitch', 'report'],
    'research': ['research', 'analyze', 'study', 'investigate', 'find information', 'data', 'market analysis', 'competitor'],
    'text': ['write', 'content', 'copy', 'article', 'blog', 'description', 'text', 'copywriting', 'marketing copy'],
    'audio': ['transcribe', 'speech to text', 'convert audio', 'meeting notes', 'voice']
  };
  
  const detectedTools: string[] = [];
  let toolScores: Record<string, number> = {};
  
  // Find matching tools with scoring
  for (const [tool, terms] of Object.entries(keywords)) {
    const matches = terms.filter(term => requestLower.includes(term));
    if (matches.length > 0) {
      toolScores[tool] = matches.length;
      detectedTools.push(tool);
    }
  }
  
  // Sort tools by relevance score
  detectedTools.sort((a, b) => toolScores[b] - toolScores[a]);
  
  // Business project detection - always include research and multiple tools
  const businessIndicators = ['business', 'company', 'startup', 'sell', 'products', 'services', 'customers', 'market'];
  const isBusinessProject = businessIndicators.some(indicator => requestLower.includes(indicator));
  
  // If business project, ensure comprehensive workflow
  if (isBusinessProject && !isRefinement) {
    if (!detectedTools.includes('research')) detectedTools.unshift('research');
    if (!detectedTools.includes('website') && !detectedTools.includes('application')) {
      detectedTools.push('website');
    }
    if (!detectedTools.includes('image')) detectedTools.push('image');
    if (!detectedTools.includes('text')) detectedTools.push('text');
  }
  
  // If no specific tools detected, default based on context
  if (detectedTools.length === 0) {
    detectedTools.push('text');
  }
  
  // Determine complexity with better logic
  let complexity: 'simple' | 'medium' | 'complex' = 'simple';
  const complexWords = ['business', 'marketing', 'campaign', 'strategy', 'complete', 'full', 'comprehensive', 'launch', 'brand'];
  const mediumWords = ['professional', 'modern', 'creative', 'custom', 'multiple', 'detailed'];
  
  const complexScore = complexWords.filter(word => requestLower.includes(word)).length;
  const mediumScore = mediumWords.filter(word => requestLower.includes(word)).length;
  
  if (complexScore > 0 || detectedTools.length > 2 || isBusinessProject) {
    complexity = 'complex';
  } else if (mediumScore > 0 || detectedTools.length > 1) {
    complexity = 'medium';
  }
  
  // Extract intent with better detection
  let intent = 'create';
  if (requestLower.includes('research') || requestLower.includes('analyze') || requestLower.includes('study')) {
    intent = 'research';
  } else if (isRefinement) {
    intent = 'refine';
  } else if (requestLower.includes('plan') || requestLower.includes('strategy') || requestLower.includes('roadmap')) {
    intent = 'plan';
  } else if (isBusinessProject) {
    intent = 'launch';
  }
  
  return { tools: detectedTools, intent, complexity, isRefinement };
}

function generateOptimizedPrompt(tool: string, userRequest: string, context: string = '', isRefinement: boolean = false): string {
  const structure = promptStructures[tool] || promptStructures['text'];
  const basePrompt = userRequest.trim();
  
  // Enhanced prompt generation with more detail and structure
  if (tool === 'research') {
    const topic = extractMainTopic(basePrompt);
    return `Conduct comprehensive research on ${topic}. Analyze current market trends, competitor strategies, target audience preferences, and industry best practices. Include quantitative data, case studies, and actionable insights. Structure your findings with: 1) Market Overview, 2) Competitive Analysis, 3) Target Audience Insights, 4) Opportunities & Challenges, 5) Strategic Recommendations. ${context}`.trim();
  } else if (tool === 'website') {
    const projectType = extractProjectType(basePrompt);
    const features = extractFeatures(basePrompt);
    const style = extractDesignStyle(basePrompt);
    const functionality = extractFunctionality(basePrompt);
    return `Create a comprehensive ${projectType} website with the following specifications:

DESIGN REQUIREMENTS:
- ${style} design aesthetic with modern, responsive layout
- Professional color scheme that reflects the brand identity
- Mobile-first design approach for all devices
- Clean typography and intuitive navigation

CORE FEATURES:
- ${features}
- ${functionality}
- SEO optimization and fast loading speeds
- Contact forms with validation
- Social media integration

PAGES & STRUCTURE:
- Homepage with compelling hero section and clear value proposition
- About page telling the brand story
- Services/Products showcase with detailed descriptions
- Testimonials and social proof sections
- Contact page with location and contact details

TECHNICAL SPECIFICATIONS:
- Clean, semantic HTML structure
- Modern CSS with animations and hover effects
- Accessibility compliant (WCAG 2.1)
- Performance optimized images and assets

${context}`.trim();
  } else if (tool === 'image') {
    const subject = extractSubject(basePrompt);
    const style = extractStyle(basePrompt);
    const mood = extractMood(basePrompt);
    return `Create a professional ${style} image featuring ${subject}. 

VISUAL SPECIFICATIONS:
- ${mood} mood and atmosphere
- High resolution and crisp detail
- Professional composition with rule of thirds
- Appropriate lighting that enhances the subject
- Color palette that conveys the intended message

TECHNICAL REQUIREMENTS:
- High quality, print-ready resolution
- Balanced exposure and contrast
- Sharp focus on key elements
- Suitable for web and print use
- Professional color grading

STYLE NOTES:
- Modern and visually appealing
- Brand-appropriate aesthetic
- Clear focal point and visual hierarchy
- ${context}`.trim();
  } else if (tool === 'art') {
    const subject = extractSubject(basePrompt);
    const style = extractStyle(basePrompt);
    const mood = extractMood(basePrompt);
    return `Create an artistic masterpiece featuring ${subject} in ${style} style.

ARTISTIC VISION:
- ${mood} emotional tone and atmosphere
- Rich color palette with intentional color theory
- Dynamic composition with strong visual flow
- Detailed textures and artistic techniques
- Unique perspective and creative interpretation

TECHNICAL EXECUTION:
- High detail and artistic refinement
- Professional artistic quality
- Balanced composition and visual weight
- Expressive brushwork or digital technique
- Museum-quality finish

${context}`.trim();
  } else if (tool === 'music') {
    const style = extractMusicStyle(basePrompt);
    const instruments = extractInstruments(basePrompt);
    const mood = extractMood(basePrompt);
    const duration = extractDuration(basePrompt);
    return `Compose ${style} music with the following specifications:

MUSICAL ELEMENTS:
- Primary instruments: ${instruments}
- ${mood} emotional tone and energy level
- ${duration} duration with natural flow
- Memorable melody with harmonic depth
- Professional arrangement and mixing

STRUCTURE & COMPOSITION:
- Clear intro, development, and conclusion
- Dynamic variations to maintain interest
- Smooth transitions between sections
- Balanced frequency spectrum
- Professional production quality

INTENDED USE:
- Background music that enhances without distracting
- Loopable if needed for extended play
- Appropriate volume levels for the intended environment
- ${context}`.trim();
  } else if (tool === 'text') {
    const writingType = extractWritingType(basePrompt);
    const tone = extractTone(basePrompt);
    return `Create compelling ${writingType} content with the following specifications:

CONTENT STRATEGY:
- ${tone} tone that resonates with the target audience
- Clear value proposition and key messaging
- Engaging headlines and subheadings
- Persuasive call-to-action elements
- SEO-optimized content structure

WRITING REQUIREMENTS:
- Professional, error-free copy
- Scannable format with bullet points and short paragraphs
- Compelling storytelling elements
- Benefits-focused rather than feature-focused
- Brand voice consistency throughout

TARGET AUDIENCE CONSIDERATIONS:
- Address specific pain points and needs
- Use appropriate language and terminology
- Include social proof and credibility indicators
- Clear next steps for reader engagement
- ${context}`.trim();
  } else if (tool === 'presentation') {
    return `Create a professional presentation about ${extractMainTopic(basePrompt)} with the following requirements:

STRUCTURE & CONTENT:
- Compelling title slide with clear value proposition
- Executive summary highlighting key points
- Problem statement and market opportunity
- Solution overview with benefits
- Implementation roadmap or next steps
- Strong closing with clear call-to-action

DESIGN SPECIFICATIONS:
- Professional, cohesive visual design
- Consistent color scheme and typography
- High-quality images and graphics
- Minimal text per slide for clarity
- Visual hierarchy that guides attention

AUDIENCE ENGAGEMENT:
- Storytelling elements to maintain interest
- Data visualizations and charts where relevant
- Interactive elements or discussion points
- Clear takeaways for each section
- ${context}`.trim();
  } else {
    return `${basePrompt}. Please provide a comprehensive, detailed response with specific examples and actionable insights. ${context}`.trim();
  }
}

function extractProjectType(text: string): string {
  const types = ['business', 'personal', 'portfolio', 'e-commerce', 'blog', 'landing page'];
  for (const type of types) {
    if (text.toLowerCase().includes(type)) return type;
  }
  return 'professional';
}

function extractFeatures(text: string): string {
  const features = [];
  const commonFeatures = ['contact form', 'gallery', 'menu', 'about section', 'testimonials', 'booking system'];
  for (const feature of commonFeatures) {
    if (text.toLowerCase().includes(feature.replace(' ', ''))) {
      features.push(feature);
    }
  }
  return features.length > 0 ? features.join(', ') : 'homepage with hero section, about section, contact page';
}

function extractDesignStyle(text: string): string {
  const styles = ['modern', 'minimalist', 'elegant', 'professional', 'creative', 'bold'];
  for (const style of styles) {
    if (text.toLowerCase().includes(style)) return style;
  }
  return 'modern';
}

function extractFunctionality(text: string): string {
  const funcs = ['contact form', 'online ordering', 'booking system', 'payment integration', 'user accounts'];
  const found = funcs.filter(func => text.toLowerCase().includes(func.replace(' ', '')));
  return found.length > 0 ? found.join(', ') : 'contact form and responsive design';
}

function extractSubject(text: string): string {
  // Simple extraction - in real implementation, this would be more sophisticated
  return text.split(' ').slice(0, 10).join(' ');
}

function extractStyle(text: string): string {
  const styles = ['realistic', 'artistic', 'cartoon', 'abstract', 'minimalist', 'detailed'];
  for (const style of styles) {
    if (text.toLowerCase().includes(style)) return style;
  }
  return 'professional style';
}

function extractMood(text: string): string {
  const moods = ['warm', 'cool', 'energetic', 'calm', 'professional', 'creative', 'friendly'];
  for (const mood of moods) {
    if (text.toLowerCase().includes(mood)) return mood;
  }
  return 'professional';
}

function extractMusicStyle(text: string): string {
  const styles = ['acoustic', 'electronic', 'classical', 'jazz', 'ambient', 'upbeat'];
  for (const style of styles) {
    if (text.toLowerCase().includes(style)) return style;
  }
  return 'ambient';
}

function extractInstruments(text: string): string {
  const instruments = ['guitar', 'piano', 'drums', 'violin', 'synthesizer'];
  const found = instruments.filter(inst => text.toLowerCase().includes(inst));
  return found.length > 0 ? found.join(' and ') : 'gentle instruments';
}

function extractDuration(text: string): string {
  const match = text.match(/(\d+)\s*(minute|min|second|sec)/i);
  if (match) return `${match[1]} ${match[2]}`;
  return '2-minute';
}

function extractMainTopic(text: string): string {
  // Extract main topic from the request
  const words = text.split(' ').filter(word => word.length > 3);
  return words.slice(0, 5).join(' ');
}

function extractWritingType(text: string): string {
  const types = ['marketing copy', 'blog post', 'product description', 'email', 'social media', 'website copy'];
  for (const type of types) {
    if (text.toLowerCase().includes(type)) return type;
  }
  return 'professional content';
}

function extractTone(text: string): string {
  const tones = ['professional', 'friendly', 'authoritative', 'conversational', 'persuasive', 'informative'];
  for (const tone of tones) {
    if (text.toLowerCase().includes(tone)) return tone;
  }
  return 'professional and engaging';
}

function generateStepByStepResponse(userRequest: string, previousResponse?: string, conversationHistory: any[] = []): string {
  // Extract context from conversation history
  let conversationContext = '';
  if (conversationHistory.length > 0) {
    const recentAssistantMessages = conversationHistory
      .filter(msg => msg.role === 'assistant')
      .slice(-2)
      .map(msg => msg.content)
      .join('\n\n');
    
    if (recentAssistantMessages) {
      conversationContext = `Previous conversation context: ${recentAssistantMessages}`;
    }
  }

  const analysis = analyzeUserRequest(userRequest, conversationContext || previousResponse);
  const { tools, intent, complexity, isRefinement } = analysis;
  
  let steps: string[] = [];
  let stepNumber = 1;
  
  // Handle refinement requests
  if (isRefinement && previousResponse) {
    // For refinement requests, enhance the same tools but with more detailed prompts
    const mainTool = tools[0] || 'text';
    const toolInfo = aiToolsMap[mainTool];
    
    if (toolInfo) {
      const enhancedPrompt = generateOptimizedPrompt(mainTool, userRequest, "Provide a more comprehensive, detailed approach with specific examples and step-by-step implementation guidance.", true);
      
      steps.push(`🎯 **Enhanced ${toolInfo.name} Prompt**

**Comprehensive prompt to copy:**
"${enhancedPrompt}"

🔗 **Use this tool:** [${toolInfo.name} →](${toolInfo.url})

💡 **Enhanced approach:** This expanded prompt provides more structure, specific requirements, and detailed guidance for better results.

---`);
      
      return steps.join('\n\n');
    }
  }
  
  // Comprehensive workflow generation
  const workflowSteps = generateComprehensiveWorkflow(userRequest, tools, intent, complexity);
  
  for (const step of workflowSteps) {
    steps.push(`🎯 **Step ${stepNumber}: ${step.title}**

**Detailed prompt to copy:**
"${step.prompt}"

🔗 **Use this tool:** [${step.toolName} →](${step.toolUrl})

💡 **Why this step matters:** ${step.explanation}

📋 **Expected outcome:** ${step.outcome}

---`);
    stepNumber++;
  }
  
  // Add final integration step for complex projects
  if (complexity === 'complex' && steps.length > 3) {
    const integrationStep = generateIntegrationStep(userRequest, tools);
    steps.push(`🎯 **Step ${stepNumber}: ${integrationStep.title}**

**Integration prompt to copy:**
"${integrationStep.prompt}"

🔗 **Use this tool:** [${integrationStep.toolName} →](${integrationStep.toolUrl})

💡 **Final integration:** ${integrationStep.explanation}

🚀 **Launch readiness:** ${integrationStep.outcome}`);
  }
  
  return steps.join('\n\n');
}

function generateComprehensiveWorkflow(userRequest: string, tools: string[], intent: string, complexity: string) {
  const workflowSteps = [];
  const isBusinessProject = userRequest.toLowerCase().includes('business') || userRequest.toLowerCase().includes('sell');
  
  // Step 1: Research (for medium/complex projects)
  if (complexity !== 'simple' || intent === 'plan' || intent === 'launch') {
    const researchTool = aiToolsMap['research'];
    workflowSteps.push({
      title: 'Strategic Research & Market Analysis',
      prompt: generateOptimizedPrompt('research', userRequest, 'Focus on actionable insights that will inform all subsequent decisions.'),
      toolName: researchTool.name,
      toolUrl: researchTool.url,
      explanation: 'Foundation research prevents costly mistakes and ensures market-fit solutions.',
      outcome: 'Clear market insights, competitor analysis, and strategic direction.'
    });
  }
  
  // Step 2-N: Core creation steps based on detected tools
  for (const tool of tools) {
    const toolInfo = aiToolsMap[tool];
    if (!toolInfo || tool === 'research') continue; // Skip research as it's handled above
    
    const stepTitle = getStepTitle(tool, isBusinessProject);
    const contextualPrompt = generateOptimizedPrompt(tool, userRequest, workflowSteps.length > 0 ? 'Incorporate insights from your research to ensure market relevance.' : '');
    
    workflowSteps.push({
      title: stepTitle,
      prompt: contextualPrompt,
      toolName: toolInfo.name,
      toolUrl: toolInfo.url,
      explanation: getStepExplanation(tool, isBusinessProject),
      outcome: getExpectedOutcome(tool)
    });
  }
  
  // Additional steps for business projects
  if (isBusinessProject && complexity === 'complex') {
    // Add marketing content step if not already included
    if (!tools.includes('text')) {
      const textTool = aiToolsMap['text'];
      workflowSteps.push({
        title: 'Marketing Content & Messaging Strategy',
        prompt: generateOptimizedPrompt('text', `Create comprehensive marketing materials for ${userRequest}`, 'Focus on conversion-oriented copy that drives action.'),
        toolName: textTool.name,
        toolUrl: textTool.url,
        explanation: 'Compelling marketing content converts visitors into customers.',
        outcome: 'Sales-ready marketing copy, value propositions, and call-to-action elements.'
      });
    }
  }
  
  return workflowSteps;
}

function generateIntegrationStep(userRequest: string, tools: string[]) {
  const textTool = aiToolsMap['text'];
  return {
    title: 'Integration & Launch Strategy',
    prompt: `Create a comprehensive launch plan for ${userRequest}. Analyze how all created assets (${tools.map(t => aiToolsMap[t]?.name || t).join(', ')}) work together. Provide:

INTEGRATION CHECKLIST:
- How each component supports the overall strategy
- Quality assurance steps for each element
- Brand consistency verification across all materials
- User experience flow optimization

LAUNCH STRATEGY:
- Pre-launch preparation timeline
- Marketing campaign coordination
- Performance metrics to track
- Optimization plan for continuous improvement

RISK MITIGATION:
- Potential issues and solutions
- Backup plans for critical components
- Monitoring and response protocols`,
    toolName: textTool.name,
    toolUrl: textTool.url,
    explanation: 'Ensures all components work cohesively for maximum impact and identifies potential issues before launch.',
    outcome: 'Complete launch-ready strategy with integrated quality assurance and monitoring plan.'
  };
}

function getStepTitle(tool: string, isBusinessProject: boolean): string {
  const titles = {
    'website': isBusinessProject ? 'Business Website Development' : 'Professional Website Creation',
    'application': isBusinessProject ? 'Customer-Facing Application' : 'Application Development',
    'image': isBusinessProject ? 'Brand Visual Identity & Assets' : 'Visual Content Creation',
    'art': isBusinessProject ? 'Artistic Brand Elements' : 'Custom Artwork Creation',
    'music': isBusinessProject ? 'Brand Audio Identity' : 'Audio Content Creation',
    'video': isBusinessProject ? 'Marketing Video Content' : 'Video Production',
    'presentation': isBusinessProject ? 'Business Presentation & Pitch Deck' : 'Professional Presentation',
    'text': isBusinessProject ? 'Sales & Marketing Copy' : 'Content Writing',
    'audio': 'Audio Processing & Transcription'
  };
  return titles[tool] || `${tool.charAt(0).toUpperCase() + tool.slice(1)} Creation`;
}

function getStepExplanation(tool: string, isBusinessProject: boolean): string {
  const explanations = {
    'website': isBusinessProject ? 'Your website is your 24/7 salesperson - it needs to convert visitors into customers.' : 'A professional website establishes credibility and showcases your work effectively.',
    'application': isBusinessProject ? 'Custom applications provide unique value propositions that differentiate you from competitors.' : 'Well-designed applications solve specific problems and provide great user experiences.',
    'image': isBusinessProject ? 'Visual branding creates immediate recognition and communicates professionalism to potential customers.' : 'Quality visuals enhance engagement and communicate your message effectively.',
    'art': isBusinessProject ? 'Unique artistic elements set your brand apart and create emotional connections with customers.' : 'Custom artwork adds personality and visual interest to your projects.',
    'music': isBusinessProject ? 'Audio branding creates memorable experiences and reinforces brand identity.' : 'Quality audio content enhances the overall user experience.',
    'video': isBusinessProject ? 'Video content has the highest engagement rates and conversion potential across all platforms.' : 'Video content is highly engaging and effective for communication.',
    'presentation': isBusinessProject ? 'Professional presentations are crucial for investor pitches, client meetings, and sales processes.' : 'Well-designed presentations communicate ideas clearly and persuasively.',
    'text': isBusinessProject ? 'Compelling copy directly impacts conversion rates and customer acquisition costs.' : 'Quality content informs, engages, and guides readers toward desired actions.',
    'audio': 'Audio processing ensures clear communication and professional presentation.'
  };
  return explanations[tool] || `${tool.charAt(0).toUpperCase() + tool.slice(1)} content adds value to your project.`;
}

function getExpectedOutcome(tool: string): string {
  const outcomes = {
    'website': 'Fully functional, conversion-optimized website ready for launch.',
    'application': 'User-tested application with intuitive interface and core functionality.',
    'image': 'Professional visual assets including logos, graphics, and brand elements.',
    'art': 'Custom artwork that enhances brand identity and visual appeal.',
    'music': 'High-quality audio content that enhances user experience.',
    'video': 'Engaging video content optimized for target platforms.',
    'presentation': 'Professional presentation ready for high-stakes meetings.',
    'text': 'Conversion-focused copy that drives engagement and action.',
    'audio': 'Clear, professional audio content ready for distribution.'
  };
  return outcomes[tool] || `High-quality ${tool} content ready for use.`;
}

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

serve(async (req) => {
  console.log('🔔 pi-prompt-provider invoked:', {
    method: req.method,
    url: req.url,
  });

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userRequest, conversationHistory = [], autoProject = false, correlationId } = await req.json();
    
    if (!userRequest?.trim()) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'User request is required'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }

    console.log('Processing user request:', userRequest);
    console.log('Conversation history length:', conversationHistory.length);
    console.log('Auto project creation:', autoProject);
    
    // Generate step-by-step response with conversation context
    const guidance = generateStepByStepResponse(userRequest, '', conversationHistory);
    
    // If autoProject is false, return guidance only
    if (!autoProject) {
      return new Response(
        JSON.stringify({
          success: true,
          response: guidance,
          guidance: guidance,
          plan: null,
          sessionId: null,
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Create Supabase client with user's auth
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: {
        headers: {
          Authorization: req.headers.get('Authorization') ?? ''
        }
      }
    });

    // Get authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error('Authentication error:', userError);
      return new Response(
        JSON.stringify({
          success: true,
          response: guidance,
          guidance: guidance,
          project: null,
          plan: null,
          error: 'Authentication required for project creation',
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Create a fresh chat session for the project
    console.log('Creating new chat session for user:', user.id);
    const { data: sessionRow, error: sessionError } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: user.id,
        persona: 'pidra',
        title: 'Pidra Chat',
        starred: false
      })
      .select('id')
      .single();

    if (sessionError || !sessionRow?.id) {
      console.error('Session creation error:', sessionError);
      return new Response(
        JSON.stringify({
          success: true,
          response: guidance,
          guidance: guidance,
          project: null,
          plan: null,
          error: 'Failed to create project session',
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const sessionId = sessionRow.id;
    console.log('Created session:', sessionId);

    // Call AI Orchestrator to create the project plan (idempotently)
    const cid = correlationId ?? crypto.randomUUID();
    const orchestratorUrl = `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/ai-orchestrator`;
    
    console.log('Calling AI Orchestrator at:', orchestratorUrl);
    const orchestratorResponse = await fetch(orchestratorUrl, {
      method: 'POST',
      headers: {
        'Authorization': req.headers.get('Authorization') ?? '',
        'Content-Type': 'application/json',
        'x-correlation-id': cid,
      },
      body: JSON.stringify({
        sessionId: sessionId,
        mode: 'plan',
        assistantType: 'project-planner',
        userRequest: userRequest,
        context: {
          guidanceFromPidra: guidance,
          originalRequest: userRequest
        }
      }),
    });

    const orchestratorText = await orchestratorResponse.text();
    let orchestratorData = null;
    
    try {
      orchestratorData = JSON.parse(orchestratorText);
    } catch (parseError) {
      console.error('Failed to parse orchestrator response:', parseError);
    }

    if (!orchestratorResponse.ok) {
      console.error('Orchestrator error:', orchestratorResponse.status, orchestratorText);
      return new Response(
        JSON.stringify({
          success: true,
          response: guidance,
          guidance: guidance,
          project: null,
          plan: null,
          orchestratorError: orchestratorData || orchestratorText,
          sessionId: sessionId,
          timestamp: new Date().toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Successfully created project plan:', orchestratorData);
    
    return new Response(
      JSON.stringify({
        success: true,
        response: guidance,
        guidance: guidance,
        plan: orchestratorData,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in pi-prompt-provider:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Failed to generate prompt guidance',
        message: error.message || String(error)
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});