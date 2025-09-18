import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type OnboardingContextValue = {
  showTutorial: boolean;
  startTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  endTutorial: () => void;
  step: number;
  completed: boolean;

  showDemo: boolean;
  openDemo: () => void;
  closeDemo: () => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

const LS_PREFIX = 'pidrai.onboarding';
const getLS = <T,>(k: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(`${LS_PREFIX}.${k}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const setLS = (k: string, v: unknown) => {
  try {
    localStorage.setItem(`${LS_PREFIX}.${k}`, JSON.stringify(v));
  } catch {}
};

export const OnboardingProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    setCompleted(getLS<boolean>('tutorial.completed', false));
    setStep(getLS<number>('tutorial.step', 0));
  }, []);

  useEffect(() => setLS('tutorial.step', step), [step]);
  useEffect(() => setLS('tutorial.completed', completed), [completed]);

  const value = useMemo<OnboardingContextValue>(() => ({
    showTutorial,
    startTutorial: () => { setShowTutorial(true); setStep(0); setCompleted(false); },
    nextStep: () => setStep((s) => s + 1),
    prevStep: () => setStep((s) => Math.max(0, s - 1)),
    endTutorial: () => { setShowTutorial(false); setCompleted(true); },

    step,
    completed,

    showDemo,
    openDemo: () => setShowDemo(true),
    closeDemo: () => setShowDemo(false),
  }), [showTutorial, step, completed, showDemo]);

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
};