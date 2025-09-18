import React from 'react';
import { PageLayout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { ExternalLink, Video, Sparkles, Camera, Film } from 'lucide-react';

export default function RunwayMLDetail() {
  return (
    <PageLayout
      title="RunwayML - AI Video Generation"
      description="Advanced AI video generation and editing platform for creative professionals"
      metaTitle="RunwayML - AI Video Generator | PIDRAI AI Tools"
      metaDescription="Discover RunwayML, the leading AI video generation platform. Create stunning videos from text prompts and transform your creative workflow."
    >
      <div className="max-w-4xl mx-auto py-16 px-4">
        <div className="text-center mb-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
            <Video className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            RunwayML
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Next-generation AI video generation platform
          </p>
          <Button 
            asChild 
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg"
          >
            <a href="https://runwayml.com" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-5 w-5" />
              Try RunwayML
            </a>
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
            <Sparkles className="h-8 w-8 text-purple-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Key Features</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Text-to-video generation</li>
              <li>• Image-to-video transformation</li>
              <li>• Video style transfer</li>
              <li>• Motion graphics creation</li>
              <li>• AI-powered video editing</li>
              <li>• Real-time collaboration</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-200">
            <Camera className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Use Cases</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Social media content creation</li>
              <li>• Marketing video production</li>
              <li>• Concept visualization</li>
              <li>• Artistic experimentation</li>
              <li>• Prototype development</li>
              <li>• Educational content</li>
            </ul>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl border border-gray-200 mb-8">
          <Film className="h-8 w-8 text-purple-600 mb-4" />
          <h3 className="text-2xl font-semibold mb-4">About RunwayML</h3>
          <p className="text-gray-700 mb-4">
            RunwayML is at the forefront of AI-powered video generation technology. Their Gen-2 model can create
            realistic video clips from text descriptions, transform existing footage with AI, and enable creators
            to produce content that was previously impossible or extremely time-consuming.
          </p>
          <p className="text-gray-700 mb-4">
            The platform combines cutting-edge machine learning with an intuitive interface, making advanced
            AI video generation accessible to creators, marketers, and artists of all skill levels.
          </p>
          
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 mt-6">
            <h4 className="font-semibold text-purple-800 mb-2">How PIDRAI integrates RunwayML:</h4>
            <p className="text-purple-700 text-sm">
              PIDRAI's AI Orchestrator can leverage RunwayML for video generation tasks in complex projects,
              enabling seamless integration of AI-generated video content into multi-media workflows.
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