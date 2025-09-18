import React from 'react';

export default function WhisperDetail() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <h1 className="text-4xl font-bold mb-4">Whisper</h1>
      <h2 className="text-xl text-blue-700 font-semibold mb-2">AI speech-to-text</h2>
      <p className="mb-6 text-gray-700">
        Whisper is an AI model for automatic speech recognition (ASR) developed by OpenAI. It transcribes audio and video content into text, making it easy to capture, search, and analyze spoken information.
      </p>
      <h3 className="text-lg font-bold mb-2">What does Whisper do?</h3>
      <ul className="list-disc pl-6 mb-6 text-gray-700">
        <li>Transcribes audio and video files into text</li>
        <li>Supports multiple languages and accents</li>
        <li>Enables searchable, accessible meeting notes and transcripts</li>
      </ul>
      <h3 className="text-lg font-bold mb-2">How does Pidrai use Whisper?</h3>
      <p className="text-gray-700">
        Pidrai uses Whisper to transcribe meetings, lectures, and audio notes. This makes it easy for users to review, search, and share important information from spoken content.
      </p>
    </div>
  );
} 