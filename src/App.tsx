
/**
 * @fileoverview Main Application Component
 * 
 * This is the root component of the PIDRAI AI Platform that sets up the core
 * application structure including routing, context providers, and global UI components.
 * 
 * Key Features:
 * - React Router setup for client-side routing
 * - Context providers for global state management (Auth, Subscription, Projects, Onboarding)
 * - Global UI components (Toast notifications, Tooltips, Modals)
 * - Protected route handling for authenticated areas
 * - Comprehensive route definitions for all application pages
 * 
 * Architecture:
 * - Uses React 18 with TypeScript for type safety
 * - Implements provider pattern for state management
 * - Lazy loading with React.Suspense for performance
 * - Mobile-responsive design with adaptive layouts
 * 
 * @author PIDRAI Team
 * @version 2.0.0
 */

import React from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ProjectProvider } from "@/contexts/ProjectContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { OnboardingProvider } from "@/contexts/OnboardingContext";
import { TutorialOverlay } from "@/components/TutorialOverlay";
import { DemoModal } from "@/components/DemoModal";

import Header from '@/components/Header';
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Subscriptions from "./pages/Subscriptions";
import AIFeatures from "./pages/AIFeatures";
import PromptGuide from "./pages/PromptGuide";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";
import AIAssistant from "@/components/AIAssistant";
import ProjectTaskOrchestrator from "@/components/ProjectTaskOrchestrator";
import AIDirectory from "@/components/AIDirectory";
import Help from "./pages/Help";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import LoadingScreen from '@/components/ui/LoadingScreen';
import DraPersonaSelect from './pages/DraPersonaSelect';
import DraPersonaPersonalize from './pages/DraPersonaPersonalize';
import DraWorkspaces from './pages/DraWorkspaces';
import ChatGPTDetail from './pages/ai-tool-chatgpt';
import MidjourneyDetail from './pages/ai-tool-midjourney';
import RunwayMLDetail from './pages/ai-tool-runwayml';
import DalleDetail from './pages/ai-tool-dalle';
import PiOrchestratorDetail from './pages/ai-tool-piorchestrator';
import WhisperDetail from './pages/ai-tool-whisper';
import AIToolsDirectory from './pages/ai-tools-directory';
import DraChatPage from './pages/DraChatPage';
import DraInterfacePage from './pages/DraInterface';
import DraArtistWorkspace from './pages/DraArtistWorkspace';
import DraStudentWorkspace from './pages/DraStudentWorkspace';
import DraBusinessWorkspace from './pages/DraBusinessWorkspace';
import DraDeveloperWorkspace from './pages/DraDeveloperWorkspace';
import DraExecutiveWorkspace from './pages/DraExecutiveWorkspace';
import DraAnalystWorkspace from './pages/DraAnalystWorkspace';
import DraBusinessWorkspaceChat from '@/pages/DraBusinessWorkspaceChat';
import DraDeveloperWorkspaceChat from '@/pages/DraDeveloperWorkspaceChat';
import DraArtistWorkspaceChat from '@/pages/DraArtistWorkspaceChat';
import DraStudentWorkspaceChat from '@/pages/DraStudentWorkspaceChat';
import DraAnalystWorkspaceChat from '@/pages/DraAnalystWorkspaceChat';
import DraExecutiveWorkspaceChat from '@/pages/DraExecutiveWorkspaceChat';
import ProtectedRoute from '@/components/ProtectedRoute';
import DraUnlockPage from '@/components/DraUnlockPage';
import PiPromptProviderPage from '@/pages/PiPromptProvider';
import PiPage from './pages/Pi';
import WorkspaceDashboard from './pages/dra/WorkspaceDashboard';
import CodingWorkspace from './pages/dra/CodingWorkspace';
import { MusicStudio } from './pages/MusicStudio';
import AdminSubscriptions from './pages/AdminSubscriptions';




/**
 * Main application content component that renders the core layout structure.
 * 
 * Handles:
 * - Main layout with header and content areas
 * - Route rendering with lazy loading and suspense boundaries
 * - Global loading states and error boundaries
 * 
 * @returns The main application layout with routing
 */
const ApplicationContent = () => {

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <React.Suspense fallback={<LoadingScreen message="Loading page..." />}>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            {/* <Route path="/ai-features" element={<AIFeatures />} /> */}
            {/* <Route path="/ai-tools-directory" element={<AIToolsDirectory />} /> */}
            <Route path="/ai-orchestrator" element={<ProtectedRoute><ProjectTaskOrchestrator /></ProtectedRoute>} />
            <Route path="/ai-orchestrator/:sessionId" element={<ProtectedRoute><ProjectTaskOrchestrator /></ProtectedRoute>} />
            <Route path="/pi" element={<ProtectedRoute><PiPage /></ProtectedRoute>} />
            <Route path="/pi-prompt-provider" element={<ProtectedRoute><PiPromptProviderPage /></ProtectedRoute>} />
            <Route path="/pi-prompt-provider/:sessionId" element={<ProtectedRoute><PiPromptProviderPage /></ProtectedRoute>} />
            <Route path="/prompt-guide" element={<PromptGuide />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            {/* <Route path="/notifications" element={<Notifications />} /> */}
            <Route path="/admin/subscriptions" element={<ProtectedRoute><AdminSubscriptions /></ProtectedRoute>} />
            <Route path="/help" element={<Help />} />
            <Route path="/music-studio" element={<ProtectedRoute><MusicStudio /></ProtectedRoute>} />
            <Route path="/dra-unlock" element={<DraUnlockPage />} />
            <Route path="/agents" element={<ProtectedRoute><DraWorkspaces /></ProtectedRoute>} />
            
            <Route path="/dra-interface" element={<ProtectedRoute><DraInterfacePage /></ProtectedRoute>} />
            <Route path="/dra-workspace/artist" element={<ProtectedRoute><DraArtistWorkspace /></ProtectedRoute>} />
            <Route path="/dra-workspace/student" element={<ProtectedRoute><DraStudentWorkspace /></ProtectedRoute>} />
            <Route path="/dra-workspace/business" element={<ProtectedRoute><DraBusinessWorkspace /></ProtectedRoute>} />
            <Route path="/dra-workspace/developer" element={<ProtectedRoute><DraDeveloperWorkspace /></ProtectedRoute>} />
            <Route path="/dra-workspace/executive" element={<ProtectedRoute><DraExecutiveWorkspace /></ProtectedRoute>} />
            <Route path="/dra-workspace/analyst" element={<ProtectedRoute><DraAnalystWorkspace /></ProtectedRoute>} />
            
            <Route path="/dra-workspace/business/:assistant" element={<ProtectedRoute><DraBusinessWorkspaceChat /></ProtectedRoute>} />
            <Route path="/dra-workspace/developer/:assistant" element={<ProtectedRoute><DraDeveloperWorkspaceChat /></ProtectedRoute>} />
            <Route path="/dra-workspace/artist/:assistant" element={<ProtectedRoute><DraArtistWorkspaceChat /></ProtectedRoute>} />
            <Route path="/dra-workspace/student/:assistant" element={<ProtectedRoute><DraStudentWorkspaceChat /></ProtectedRoute>} />
            <Route path="/dra-workspace/analyst/:assistant" element={<ProtectedRoute><DraAnalystWorkspaceChat /></ProtectedRoute>} />
            <Route path="/dra-workspace/executive/:assistant" element={<ProtectedRoute><DraExecutiveWorkspaceChat /></ProtectedRoute>} />
            
            <Route path="/coding-studio" element={<ProtectedRoute><WorkspaceDashboard /></ProtectedRoute>} />
            <Route path="/dra/coding" element={<ProtectedRoute><CodingWorkspace /></ProtectedRoute>} />
            
            <Route path="/home" element={<Index />} />
            <Route path="/" element={<ProtectedRoute><DraPersonaSelect /></ProtectedRoute>} />
            <Route path="/ai-tools/chatgpt" element={<ChatGPTDetail />} />
            <Route path="/ai-tools/midjourney" element={<MidjourneyDetail />} />
            <Route path="/ai-tools/runwayml" element={<RunwayMLDetail />} />
            <Route path="/ai-tools/dalle" element={<DalleDetail />} />
            <Route path="/ai-tools/piorchestrator" element={<PiOrchestratorDetail />} />
            <Route path="/ai-tools/whisper" element={<WhisperDetail />} />
            <Route path="/ai-tools/claudeai" element={<div>Claude AI Coming Soon</div>} />
            <Route path="/ai-tools/gpt4" element={<div>GPT-4 Coming Soon</div>} />
            <Route path="/ai-tools/stablediffusion" element={<div>Stable Diffusion Coming Soon</div>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </React.Suspense>
      </main>
      
    </div>
  );
};

/**
 * Root application component that provides all necessary context providers
 * and global UI components for the PIDRAI AI Platform.
 * 
 * Provider Hierarchy:
 * 1. TooltipProvider - UI tooltips and hover states
 * 2. AuthProvider - User authentication and session management
 * 3. SubscriptionProvider - Subscription status and billing
 * 4. ProjectProvider - Project and workspace management
 * 5. OnboardingProvider - User onboarding flow state
 * 
 * Global Components:
 * - Toast notifications (dual systems for different use cases)
 * - Tutorial overlay for user guidance
 * - Demo modal for feature demonstrations
 * 
 * @returns The complete application with all providers and global components
 */
const PidraiApplication = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <AuthProvider>
      <SubscriptionProvider>
        <ProjectProvider>
          <OnboardingProvider>
            <BrowserRouter>
              <ApplicationContent />
              <TutorialOverlay />
              <DemoModal />
            </BrowserRouter>
          </OnboardingProvider>
        </ProjectProvider>
      </SubscriptionProvider>
    </AuthProvider>
  </TooltipProvider>
);

export default PidraiApplication;
