import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useOnboarding } from '@/contexts/OnboardingContext';

type Step = {
  id: string;            // matches data-tour-id on elements
  title: string;
  body: string;
  prefer?: 'right' | 'left' | 'top' | 'bottom';
};

const waitForEl = async (selector: string, timeout = 8000): Promise<HTMLElement | null> => {
  return new Promise((resolve) => {
    // Check if element already exists
    const existingEl = document.querySelector(selector) as HTMLElement;
    if (existingEl) {
      console.log('Tutorial: Element found immediately:', selector);
      return resolve(existingEl);
    }
    
    console.log('Tutorial: Waiting for element to appear:', selector);
    
    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector) as HTMLElement;
      if (el) {
        console.log('Tutorial: Element found via observer:', selector);
        observer.disconnect();
        resolve(el);
      }
    });
    
    observer.observe(document, { childList: true, subtree: true });
    setTimeout(() => {
      console.log('Tutorial: Timeout waiting for element:', selector);
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
};

const STEPS: Step[] = [
  { id: 'hero-start', title: 'Welcome', body: 'Pi orchestrates; Dra creates and chats.' },
  { id: 'start-journey', title: 'Start Your Journey', body: 'Begin your first conversation with Dra.', prefer: 'top' },
  { id: 'see-how', title: 'See How It Works', body: 'Open a quick demo with real flows.', prefer: 'right' },
  { id: 'dra-assistant', title: 'Meet Dra', body: 'Drafts, rewrites, brainstorms — fast.' },
  { id: 'pi-orchestrator', title: 'Meet Pi', body: 'Chains tools & AIs to get work done.' },
  { id: 'ai-partners', title: 'AI Partners', body: 'Explore our integrated AI technologies.', prefer: 'top' },
];

export const TutorialOverlay: React.FC = () => {
  const { showTutorial, step, nextStep, prevStep, endTutorial } = useOnboarding();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [targetMissing, setTargetMissing] = useState(false);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null); // Track highlighted element

  const current = useMemo(() => STEPS[Math.min(step, STEPS.length - 1)], [step]);

  useLayoutEffect(() => {
    if (!showTutorial) return;
    let cancelled = false;

    (async () => {
      const selector = `[data-tour-id="${current.id}"]`;
      console.log('Tutorial: Looking for element with selector:', selector);
      const el = await waitForEl(selector);
      if (cancelled) return;

      // Remove highlight from previous element (if any)
      if (prevFocusedRef.current) {
        console.log('Tutorial: Removing highlight from previous element');
        prevFocusedRef.current.classList.remove('tutorial-highlight');
        prevFocusedRef.current = null;
      }

      if (!el) { 
        console.warn(`Tutorial element not found: ${selector}`);
        // Check what elements with data-tour-id exist
        const allTourElements = document.querySelectorAll('[data-tour-id]');
        console.log('Available tour elements:', Array.from(allTourElements).map(el => el.getAttribute('data-tour-id')));
        
        // Check if page is still loading and try to wait
        if (document.readyState !== 'complete') {
          console.log('Tutorial: Page still loading, waiting for ready state...');
          // Instead of reloading, wait for page to complete loading
          const waitForLoad = () => {
            if (document.readyState === 'complete') {
              // Retry finding the element after load
              setTimeout(async () => {
                const retryEl = await waitForEl(selector, 3000);
                if (retryEl && !cancelled) {
                  console.log('Tutorial: Found element after page load');
                  retryEl.classList.add('tutorial-highlight');
                  prevFocusedRef.current = retryEl;
                  setTargetMissing(false);
                  const r = retryEl.getBoundingClientRect();
                  retryEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                  await new Promise(resolve => setTimeout(resolve, 500));
                  const updatedRect = retryEl.getBoundingClientRect();
                  setRect(updatedRect);
                }
              }, 1000);
            } else {
              setTimeout(waitForLoad, 100);
            }
          };
          waitForLoad();
          return;
        }
        
        setTargetMissing(true); 
        setRect(null); 
        return; 
      }

      // Add highlight class to current element
      console.log('Tutorial: Adding highlight to element:', el);
      el.classList.add('tutorial-highlight');
      prevFocusedRef.current = el;

      setTargetMissing(false);
      const r = el.getBoundingClientRect();
      
      // Ensure element is visible
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      
      // Wait a moment for scroll to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get updated position after scroll
      const updatedRect = el.getBoundingClientRect();
      setRect(updatedRect);
    })();

    const updatePosition = () => {
      const selector = `[data-tour-id="${current.id}"]`;
      const el = document.querySelector<HTMLElement>(selector);
      if (el) {
        const r = el.getBoundingClientRect();
        setRect(new DOMRect(r.left, r.top, r.width, r.height));
      }
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });

    return () => { 
      cancelled = true; 
      window.removeEventListener('resize', updatePosition); 
      window.removeEventListener('scroll', updatePosition); 
    };
  }, [showTutorial, current.id]);

  // Cleanup when tutorial ends
  useEffect(() => {
    if (!showTutorial && prevFocusedRef.current) {
      prevFocusedRef.current.classList.remove('tutorial-highlight');
      prevFocusedRef.current = null;
    }
  }, [showTutorial]);

  // Guard against duplicate tour IDs during development
  useEffect(() => {
    const dupes = STEPS
      .map(s => s.id)
      .filter((id, _, arr) => document.querySelectorAll(`[data-tour-id="${id}"]`).length > 1);
    if (dupes.length) console.warn('Duplicate data-tour-id(s):', dupes);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!showTutorial) return;
      if (e.key === 'Escape') endTutorial();
      if (e.key === 'ArrowRight') nextStep();
      if (e.key === 'ArrowLeft') prevStep();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showTutorial, nextStep, prevStep, endTutorial]);

  if (!showTutorial) return null;

  const atEnd = step >= STEPS.length - 1;

  // Tooltip placement with viewport clamping
  const tooltipStyle: React.CSSProperties = (() => {
    const margin = 16;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tooltipWidth = Math.min(520, vw - 32);
    const tooltipHeight = 200; // estimated height

    if (!rect || targetMissing) {
      return { 
        position: 'fixed',
        top: '20vh', 
        left: '50%', 
        transform: 'translateX(-50%)',
        maxWidth: tooltipWidth 
      };
    }

    // Use fixed positioning for tooltips
    const tryPos = (prefer: Step['prefer']) => {
      switch (prefer) {
        case 'top':    
          return { 
            position: 'fixed' as const,
            top: rect.top - margin - tooltipHeight, 
            left: rect.left, 
            transform: 'none'
          };
        case 'right':  
          return { 
            position: 'fixed' as const,
            top: rect.top, 
            left: rect.right + margin,
            transform: 'none'
          };
        case 'left':   
          return { 
            position: 'fixed' as const,
            top: rect.top, 
            left: rect.left - margin - tooltipWidth,
            transform: 'none'
          };
        default:       
          return { 
            position: 'fixed' as const,
            top: rect.bottom + margin, 
            left: rect.left,
            transform: 'none'
          };
      }
    };

    const order: Step['prefer'][] =
      current.prefer ? [current.prefer, 'bottom', 'right', 'left', 'top'] : ['bottom', 'right', 'left', 'top'];

    for (const pref of order) {
      const pos = tryPos(pref);
      
      // Clamp to viewport
      let { top, left } = pos;
      
      // Horizontal clamping
      left = Math.max(16, Math.min(left, vw - tooltipWidth - 16));
      
      // Vertical clamping
      top = Math.max(16, Math.min(top, vh - tooltipHeight - 16));
      
      return {
        ...pos,
        top,
        left,
        maxWidth: tooltipWidth
      };
    }
    
    return { 
      position: 'fixed' as const,
      top: '50%', 
      left: '50%', 
      transform: 'translate(-50%, -50%)',
      maxWidth: tooltipWidth 
    };
  })();

  return (
    <div aria-live="polite">
      {/* dimmer */}
      <div
        className="fixed inset-0 bg-black/50 z-[1000]"
        onClick={endTutorial}
        role="presentation"
      />
      {/* spotlight ring */}
      {!targetMissing && rect && (
        <div
          className="fixed z-[1001] rounded-2xl pointer-events-none"
          style={{
            top: rect.top - 8,
            left: rect.left - 8,
            width: rect.width + 16,
            height: rect.height + 16,
            boxShadow: '0 0 0 4px rgba(255,255,255,0.8), 0 0 0 9999px rgba(0,0,0,0.60)',
            transition: 'all 0.3s ease-out',
          }}
        />
      )}

      {/* tooltip */}
      <div
        ref={tooltipRef}
        className="z-[1002] rounded-2xl bg-neutral-900/95 text-neutral-100 p-4 shadow-xl border border-white/10"
        style={tooltipStyle}
        role="dialog"
        aria-modal="true"
        aria-label="Tutorial"
      >
        <div className="text-sm text-neutral-400 mb-1">{`Step ${step + 1} of ${STEPS.length}`}</div>
        <h3 className="text-lg font-semibold mb-1 text-white">{current.title}</h3>
        <p className="text-sm text-neutral-200 mb-4">{current.body}</p>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-sm text-white" onClick={prevStep} disabled={step === 0}>Back</button>
          {!atEnd ? (
            <button className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm" onClick={nextStep}>Next</button>
          ) : (
            <button className="px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm" onClick={endTutorial}>Finish</button>
          )}
          <button className="ml-auto px-3 py-2 rounded-lg text-sm text-neutral-400 hover:text-neutral-200" onClick={endTutorial}>Skip</button>
        </div>
      </div>
    </div>
  );
};