import React from 'react';
import { PageLayout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { ExternalLink, MessageSquare, Code, FileText, Zap } from 'lucide-react';

export default function ChatGPTDetail() {
  return (
    <PageLayout
      title="ChatGPT by OpenAI"
      description="Advanced conversational AI for writing, coding, analysis, and creative tasks"
      metaTitle="ChatGPT - AI Conversational Assistant | PIDRAI AI Tools"
      metaDescription="Learn about ChatGPT, OpenAI's powerful conversational AI. Get help with writing, coding, analysis, and creative tasks through natural language."
    >
      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="text-center mb-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
            <MessageSquare className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            ChatGPT by OpenAI
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            The world's most advanced conversational AI assistant
          </p>
          <Button 
            asChild 
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            <a href="https://chat.openai.com" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-5 w-5" />
              Try ChatGPT
            </a>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
            <Zap className="h-8 w-8 text-green-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Key Features</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Natural language conversations</li>
              <li>• Code generation and debugging</li>
              <li>• Writing and editing assistance</li>
              <li>• Data analysis and interpretation</li>
              <li>• Creative content generation</li>
              <li>• Multi-language support</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
            <Code className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Use Cases</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Programming assistance</li>
              <li>• Content writing and copywriting</li>
              <li>• Email and document drafting</li>
              <li>• Learning and tutoring</li>
              <li>• Brainstorming and ideation</li>
              <li>• Research and analysis</li>
            </ul>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl border border-gray-200 mb-8">
          <FileText className="h-8 w-8 text-purple-600 mb-4" />
          <h3 className="text-2xl font-semibold mb-4">About ChatGPT</h3>
          <p className="text-gray-700 mb-4">
            ChatGPT is a large language model developed by OpenAI that can engage in conversational interactions,
            answer questions, help with writing tasks, explain complex topics, generate code, and assist with
            creative projects. It's trained on a diverse range of internet text and can understand context
            and nuance in human language.
          </p>
          <p className="text-gray-700 mb-4">
            With its ability to maintain context across conversations and provide detailed, helpful responses,
            ChatGPT has become an essential tool for professionals, students, and creators worldwide.
          </p>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200 mt-6">
            <h4 className="font-semibold text-green-800 mb-2">How PIDRAI integrates ChatGPT:</h4>
            <p className="text-green-700 text-sm">
              PIDRAI leverages ChatGPT's powerful language capabilities across our workspace assistants,
              providing specialized prompts and contexts for different roles like business analysts,
              developers, and creative professionals.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Button variant="outline" asChild>
            <a href="/ai-tools-directory">
              ← Back to AI Tools Directory
            </a>
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}