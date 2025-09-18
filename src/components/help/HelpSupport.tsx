import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const HelpSupport = () => {
  return (
    <div className="text-center">
      <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/30 backdrop-blur-sm max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-white text-2xl">Still Need Help?</CardTitle>
          <CardDescription className="text-gray-300 text-lg">
            Can't find what you're looking for? Our support team is here to help.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild className="bg-purple-600 hover:bg-purple-700">
              <Link to="/contact">Contact Support</Link>
            </Button>
            <Button variant="outline" asChild className="border-purple-500/30 text-purple-300 hover:bg-purple-600/10">
              <Link to="/ai-features">Browse AI Features</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HelpSupport;