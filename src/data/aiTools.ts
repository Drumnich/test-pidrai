import { FileText, Image, Youtube, Mic } from 'lucide-react';

export interface AITool {
  id: string;
  name: string;
  description: string;
  details: string;
  category: string;
  pricing: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  useCases: string[];
  link: string;
  icon: React.ComponentType<any>;
  pidraiIntegration: string;
}

export const AI_TOOLS: AITool[] = [
  {
    id: '1',
    name: 'ChatGPT',
    description: 'Conversational AI for text, Q&A, and brainstorming',
    details: 'Conversations, writing, coding help, and problem-solving.',
    category: 'Text Generation',
    pricing: 'Free + Premium',
    skillLevel: 'beginner',
    useCases: ['Conversations', 'writing', 'coding help', 'problem-solving'],
    link: 'https://chat.openai.com',
    icon: FileText,
    pidraiIntegration: 'Pidrai uses ChatGPT to power natural language conversations, answer questions, and assist with writing and brainstorming.'
  },
  {
    id: '2',
    name: 'Midjourney',
    description: 'AI image generation for creatives',
    details: 'Create stunning artwork, concept art, and illustrations with AI.',
    category: 'Image Generation',
    pricing: 'Subscription',
    skillLevel: 'intermediate',
    useCases: ['Create stunning artwork', 'concept art', 'illustrations with AI'],
    link: 'https://midjourney.com',
    icon: Image,
    pidraiIntegration: 'Pidrai integrates Midjourney to help users generate creative visuals and artwork from text prompts.'
  },
  {
    id: '3',
    name: 'RunwayML',
    description: 'AI-powered video and image editing',
    details: 'Edit and generate videos, remove backgrounds, and more.',
    category: 'Video Generation',
    pricing: 'Subscription',
    skillLevel: 'advanced',
    useCases: ['Edit and generate videos', 'remove backgrounds', 'video generation'],
    link: 'https://runwayml.com',
    icon: Youtube,
    pidraiIntegration: 'Pidrai leverages RunwayML for advanced video and image editing features, including background removal and video generation.'
  },
  {
    id: '4',
    name: 'DALL·E',
    description: 'Text-to-image generation by OpenAI',
    details: 'Generate unique images from text prompts.',
    category: 'Image Generation',
    pricing: 'Pay per use',
    skillLevel: 'beginner',
    useCases: ['Generate unique images from text prompts'],
    link: 'https://openai.com/dall-e-3',
    icon: Image,
    pidraiIntegration: 'Pidrai uses DALL·E to create unique images and illustrations from your ideas and descriptions.'
  },
  {
    id: '5',
    name: 'Pi Orchestrator',
    description: 'Project management with AI',
    details: 'Organize, plan, and track projects using AI assistance.',
    category: 'Project Management',
    pricing: 'Premium',
    skillLevel: 'intermediate',
    useCases: ['Organize', 'plan', 'track projects using AI assistance'],
    link: '/ai-orchestrator',
    icon: FileText,
    pidraiIntegration: "Pidrai's Pi Orchestrator helps you manage projects, set goals, and automate workflows using AI."
  },
  {
    id: '6',
    name: 'Whisper',
    description: 'AI speech-to-text',
    details: 'Transcribe audio and video content automatically.',
    category: 'Audio Processing',
    pricing: 'Free + Premium',
    skillLevel: 'beginner',
    useCases: ['Transcribe audio and video content automatically'],
    link: 'https://openai.com/research/whisper',
    icon: Mic,
    pidraiIntegration: 'Pidrai uses Whisper to transcribe meetings, lectures, and audio notes into searchable text.'
  }
];

export const CATEGORIES = ['All', 'Text Generation', 'Image Generation', 'Video Generation', 'Project Management', 'Audio Processing'];
export const SKILL_LEVELS = ['All', 'beginner', 'intermediate', 'advanced'];