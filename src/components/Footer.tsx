import React from 'react';
import { Heart, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
const Footer = () => {
  return <footer className="bg-background/80 border-t border-border backdrop-blur-sm">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-muted-foreground text-sm">© 2025 Pidrai. All rights reserved.</p>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Github className="h-5 w-5" />
            </Link>
            <Link to="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Twitter className="h-5 w-5" />
            </Link>
            <Link to="#" className="text-muted-foreground hover:text-primary transition-colors">
              <Linkedin className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-border">
          <p className="text-center text-muted-foreground text-xs flex items-center justify-center">
            Made with <Heart className="h-3 w-3 mx-1 text-red-500" /> by the Pidrai team
          </p>
        </div>
      </div>
    </footer>;
};
export default Footer;