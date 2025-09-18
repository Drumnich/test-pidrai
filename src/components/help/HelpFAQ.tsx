import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const faqs = [
  {
    question: 'What AI models does Pidrai use?',
    answer: 'Pidrai integrates multiple AI models including GPT-4o, GPT-4o Mini, Claude, and Perplexity for different use cases.'
  },
  {
    question: 'How many messages can I send per month?',
    answer: 'Message limits depend on your subscription plan. Free users get 10 messages per month, while paid plans offer unlimited messaging.'
  },
  {
    question: 'Can I download my chat history?',
    answer: 'Yes, you can export your chat conversations and any generated files from your chat sessions.'
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, we take data security seriously. All conversations are encrypted and stored securely. We never use your data to train AI models.'
  }
];

const HelpFAQ = () => {
  return (
    <div className="mb-16">
      <h2 className="text-3xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>
      <div className="max-w-4xl mx-auto space-y-4">
        {faqs.map((faq, index) => (
          <Card key={index} className="bg-gray-900/50 border-purple-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-lg">{faq.question}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">{faq.answer}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default HelpFAQ;