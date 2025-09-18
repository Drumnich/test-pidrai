import { Bot, Brain, Sparkles, Zap, Users, TrendingUp } from "lucide-react";

export interface FeatureItem {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  path: string;
}

export interface StatItem {
  icon: React.ComponentType<any>;
  number: string;
  label: string;
}

export const AI_FEATURES: FeatureItem[] = [
  {
    icon: Bot,
    title: "Pidra AI Assistant",
    description: "Specialized AI companions designed for every stage of your journey. From personal guidance to complex project management.",
    path: "/"
  },
  {
    icon: Brain,
    title: "Pidra Orchestrator", 
    description: "Advanced AI orchestration platform that coordinates multiple AI tools and workflows for complex tasks.",
    path: "/ai-orchestrator"
  },
  {
    icon: Zap,
    title: "Pidra Prompt Provider",
    description: "Get direct, optimized prompts and tool links for immediate AI guidance. Perfect for quick solutions and step-by-step workflows.",
    path: "/pi-prompt-provider"
  },
  {
    icon: Sparkles,
    title: "AI Tools Directory",
    description: "Discover and integrate with 15+ powerful AI platforms including ChatGPT, Midjourney, and more.",
    path: "/ai-tools-directory"
  }
];

export const AI_STATS: StatItem[] = [
  { icon: Brain, number: "15+", label: "Integrated AI tools and platforms" },
  { icon: Users, number: "10K+", label: "Professionals accelerated with AI" },
  { icon: TrendingUp, number: "500+", label: "Use cases and workflows supported" }
];