
export function getWelcomeMessage(persona: string): string {
  switch (persona) {
    case 'pi':
      return "Hello! I'm Pidra Optimizer, your AI prompt optimization assistant. I can help you create optimized prompts, find the right AI tools, and provide step-by-step guidance with exact prompts to use. What would you like to create or optimize today?";
    case 'student':
      return "Hello! I'm Pidra AI Student, your specialized academic AI assistant for students aged 15-25. I can help you with thesis writing, note summarization, study schedules, exam prep, and academic research. I'll recommend the best AI tools and give you exact prompts to use. What academic challenge can I help you with today?";
    case 'artist':
      return "Hello! I'm Pidra AI Artist, your specialized creative AI assistant for artists and creative professionals. I can help you with concept generation, visual prompts, creative writing, storyboarding, and overcoming creative blocks. I'll recommend the perfect AI tools and provide exact prompts for your creative projects. What creative project can I help you with today?";
    case 'dra':
      return "Hello! I'm Pidra AI, your intelligent AI companion for any task. I can help with writing, analysis, creative projects, problem-solving, and much more. I have access to multiple AI models including GPT-4o Mini, Sonar Reasoning, and DALL-E 3 to provide you with the best assistance for each type of request. What can I help you with today?";
    default:
      return "Hello! I'm Pidra AI, your AI assistant for discovering and using AI tools effectively. I can help you build projects, find the right tools, and provide step-by-step guidance with exact prompts to use. What would you like to create or learn about today?";
  }
}
