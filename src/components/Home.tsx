
import React, { useEffect } from 'react';
import { HeroSection, AssistantsSection, AIPartnersSection, HomeLayout } from '@/components/home';
import PageMeta from '@/ui/PageMeta';

const Home = () => {
  useEffect(() => {
    document.title = "Pidrai - Your AI Journey Starts Here";
  }, []);

  // Parallax effect for background
  useEffect(() => {
    const handleScroll = () => {
      const elements = document.querySelectorAll('.parallax-element');
      elements.forEach((el) => {
        if (el instanceof HTMLElement) {
          const speedAttr = el.getAttribute('data-speed');
          const speed = speedAttr ? parseFloat(speedAttr) : 0.5;
          const yPos = -(window.scrollY * speed);
          el.style.transform = `translateY(${yPos}px)`;
        }
      });
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <PageMeta 
        title="Pidrai - Your AI Journey Starts Here"
        description="Discover, learn, and master AI tools regardless of your background. Start building your AI-powered future today with Dra and Pi assistants."
      />
      <HomeLayout>
        <HeroSection />
        <AssistantsSection />
        <AIPartnersSection />
      </HomeLayout>
    </>
  );
};

export default Home;
