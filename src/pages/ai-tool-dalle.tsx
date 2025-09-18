import React from 'react';

export default function DalleDetail() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <h1 className="text-4xl font-bold mb-4">DALL·E</h1>
      <h2 className="text-xl text-blue-700 font-semibold mb-2">Text-to-image generation by OpenAI</h2>
      <p className="mb-6 text-gray-700">
        DALL·E is an AI model developed by OpenAI that generates unique images and illustrations from text descriptions. It empowers users to turn their ideas into visual content with remarkable creativity and detail.
      </p>
      <h3 className="text-lg font-bold mb-2">What does DALL·E do?</h3>
      <ul className="list-disc pl-6 mb-6 text-gray-700">
        <li>Generates images from natural language prompts</li>
        <li>Creates illustrations, art, and visual assets</li>
        <li>Enables rapid prototyping of creative concepts</li>
      </ul>
      <h3 className="text-lg font-bold mb-2">How does Pidrai use DALL·E?</h3>
      <p className="text-gray-700">
        Pidrai uses DALL·E to help users create unique images and illustrations for projects, presentations, and creative work. Simply describe what you want to see, and Pidrai will generate visuals using DALL·E's powerful AI.
      </p>
    </div>
  );
} 