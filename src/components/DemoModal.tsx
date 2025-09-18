import React, { useState } from 'react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { Button } from '@/components/ui/button';
import { MessageCircle, Bot, Image, Code } from 'lucide-react';

const SectionCard: React.FC<React.PropsWithChildren<{ title: string; }>> = ({ title, children }) => (
  <div className="rounded-2xl border border-white/10 bg-neutral-800/60 p-4">
    <h4 className="font-semibold mb-2 text-white">{title}</h4>
    <div className="text-sm text-neutral-200">{children}</div>
  </div>
);

export const DemoModal: React.FC = () => {
  const { showDemo, closeDemo } = useOnboarding();
  const [tab, setTab] = useState<'dra' | 'pi' | 'optimizer'>('dra');
  if (!showDemo) return null;

  return (
    <div aria-live="polite">
      <div className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm" onClick={closeDemo} />
      <div className="fixed z-[1001] top-[8vh] left-1/2 -translate-x-1/2 w-[min(100vw-2rem,980px)] rounded-2xl bg-neutral-900/90 text-neutral-100 shadow-[0_10px_40px_rgba(0,0,0,0.6)] border border-white/10">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h3 className="text-xl font-semibold text-white">See How It Works</h3>
          <button 
            className="text-neutral-400 hover:text-white text-xl leading-none" 
            onClick={closeDemo} 
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="px-6 pt-4 max-h-[70vh] overflow-auto">
          <div className="inline-flex rounded-2xl bg-neutral-800/60 p-1 mb-4 border border-white/10" role="tablist">
            <button 
              role="tab" 
              aria-selected={tab==='dra'} 
              className={`px-4 py-2 rounded-xl text-sm ${tab==='dra' ? 'bg-neutral-700 shadow text-white' : 'text-neutral-300'}`} 
              onClick={() => setTab('dra')}
            >
              Dra Assistant
            </button>
            <button 
              role="tab" 
              aria-selected={tab==='pi'} 
              className={`px-4 py-2 rounded-xl text-sm ml-1 ${tab==='pi' ? 'bg-neutral-700 shadow text-white' : 'text-neutral-300'}`} 
              onClick={() => setTab('pi')}
            >
              Pidra Orchestrator
            </button>
            <button 
              role="tab" 
              aria-selected={tab==='optimizer'} 
              className={`px-4 py-2 rounded-xl text-sm ml-1 ${tab==='optimizer' ? 'bg-neutral-700 shadow text-white' : 'text-neutral-300'}`} 
              onClick={() => setTab('optimizer')}
            >
              Pi Optimizer
            </button>
          </div>

          {tab === 'dra' ? (
            <div className="grid md:grid-cols-2 gap-4">
              <SectionCard title="Real Conversation Example">
                 <div className="space-y-3">
                   <div className="bg-neutral-700/50 rounded-lg p-3 border border-white/10">
                     <div className="flex items-start gap-3">
                       <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-medium text-white">You</div>
                       <p className="text-neutral-200 text-sm flex-1">"Write a professional email declining a meeting but suggesting alternatives"</p>
                     </div>
                   </div>
                   <div className="bg-purple-900/30 rounded-lg p-3 border border-purple-500/30">
                     <div className="flex items-start gap-3">
                       <img
                         src="/lovable-uploads/d84c517e-7623-439d-ae42-ffc741e015da.png"
                         alt="Dra"
                         className="w-6 h-6 rounded-full object-contain"
                       />
                       <p className="text-neutral-200 text-sm flex-1">"Here's a polite, professional email: 'Thank you for the meeting invitation. Unfortunately, I'm not available at that time. Would Tuesday 2 PM or Wednesday 10 AM work better? I look forward to our discussion.'"</p>
                     </div>
                   </div>
                 </div>
              </SectionCard>
              <SectionCard title="Perfect for">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Writing & editing (emails, docs, creative content)</li>
                  <li>Brainstorming ideas and problem-solving</li>
                  <li>Learning new topics with explanations</li>
                  <li>Quick research and fact-checking</li>
                  <li>Code reviews and programming help</li>
                </ul>
              </SectionCard>
              <SectionCard title="How it works">
                <p>Powered by ChatGPT-4, Dra understands context and learns your preferences. Just start a conversation about anything - work, creativity, learning - and get intelligent, helpful responses.</p>
              </SectionCard>
              <SectionCard title="Pro Tip">
                <p>Be specific in your requests. Instead of "help me write," try "write a friendly follow-up email for a job interview." The more context you give, the better the result.</p>
              </SectionCard>
            </div>
          ) : tab === 'pi' ? (
            <div className="grid md:grid-cols-2 gap-6">
              <SectionCard title="Multi-AI Workflow Example">
                 <div className="space-y-3">
                   <div className="bg-neutral-700/50 rounded-lg p-3 border border-white/10">
                     <div className="flex items-start gap-3">
                       <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-medium text-white">You</div>
                       <p className="text-neutral-200 text-sm flex-1">"Create a social media campaign for our new product launch"</p>
                     </div>
                   </div>
                   <div className="bg-cyan-900/30 rounded-lg p-3 border border-cyan-500/30">
                     <div className="flex items-start gap-3">
                       <img
                         src="/lovable-uploads/d2b137f4-7c1d-4af4-95a1-7310bb0af056.png"
                         alt="Pidra Orchestrator"
                         className="w-6 h-6 rounded-full object-contain"
                       />
                       <div className="text-neutral-200 text-sm flex-1">
                         <p className="mb-2">✅ GPT-4: Generated 10 post captions</p>
                         <p className="mb-2">✅ DALL-E: Created 5 visual assets</p>
                         <p>🔄 Scheduling posts across 3 platforms...</p>
                       </div>
                     </div>
                   </div>
                 </div>
              </SectionCard>
              <SectionCard title="Perfect for Complex Projects">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Multi-step content creation workflows</li>
                  <li>Data analysis with visual reporting</li>
                  <li>Cross-platform social media management</li>
                  <li>Research synthesis and presentation</li>
                  <li>Project timeline optimization</li>
                </ul>
              </SectionCard>
              <SectionCard title="How Pi Works">
                <p>Pi breaks down complex requests into smaller tasks, coordinates multiple AI tools (GPT-4, DALL-E, Whisper), and delivers comprehensive results. It's like having an AI project manager.</p>
              </SectionCard>
              <SectionCard title="AI Tool Integration">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-blue-400" />
                    <span className="text-sm">ChatGPT-4 for analysis & content</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Image className="w-4 h-4 text-green-400" />
                    <span className="text-sm">DALL-E for image generation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Code className="w-4 h-4 text-purple-400" />
                    <span className="text-sm">GitHub Copilot for coding</span>
                  </div>
                </div>
              </SectionCard>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              <SectionCard title="Performance Analytics">
                <div className="space-y-3">
                  <div className="bg-neutral-700/50 rounded-lg p-3 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Task Completion Rate</span>
                      <span className="text-green-400 text-sm font-semibold">94%</span>
                    </div>
                    <div className="w-full bg-neutral-600 rounded-full h-2">
                      <div className="bg-green-400 h-2 rounded-full" style={{ width: '94%' }}></div>
                    </div>
                  </div>
                  <div className="bg-neutral-700/50 rounded-lg p-3 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Resource Efficiency</span>
                      <span className="text-blue-400 text-sm font-semibold">87%</span>
                    </div>
                    <div className="w-full bg-neutral-600 rounded-full h-2">
                      <div className="bg-blue-400 h-2 rounded-full" style={{ width: '87%' }}></div>
                    </div>
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Bottleneck Detection">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                    <span>Image processing: 3.2s delay detected</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span>API rate limits: 2 requests queued</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Text generation: optimal performance</span>
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Smart Optimization">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Automatic task prioritization based on deadlines</li>
                  <li>Dynamic resource allocation across workflows</li>
                  <li>Predictive scaling for high-demand periods</li>
                  <li>Cost optimization for AI service usage</li>
                  <li>Performance trend analysis and recommendations</li>
                </ul>
              </SectionCard>
              <SectionCard title="Real-time Insights">
                <p>Pi Optimizer continuously monitors all workflows, providing instant feedback on performance bottlenecks, resource usage, and optimization opportunities. Get actionable insights to maximize efficiency.</p>
              </SectionCard>
            </div>
          )}

           <div className="flex items-center justify-between py-5 border-t border-white/10 mt-6">
             <p className="text-sm text-neutral-400">Want a guided tour? Click "Start Your AI Journey" on the homepage.</p>
             <div className="flex gap-2">
               <a href="/auth" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm">
                 Get Started
               </a>
               <a href="/" className="px-4 py-2 rounded-xl bg-neutral-700 hover:bg-neutral-600 text-white text-sm">
                 Try Dra Chat
               </a>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};