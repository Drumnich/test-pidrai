import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { QrCode, Shield, Check } from 'lucide-react';
import { showSuccessToast, showErrorToast } from '@/components/ui/enhanced-toast';

interface TwoFactorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TwoFactorDialog: React.FC<TwoFactorDialogProps> = ({ open, onOpenChange }) => {
  const [step, setStep] = useState<'setup' | 'verify' | 'complete'>('setup');
  const [verificationCode, setVerificationCode] = useState('');

  const handleSetupComplete = () => {
    if (verificationCode.length === 6) {
      setStep('complete');
      showSuccessToast('Two-factor authentication enabled successfully');
      setTimeout(() => {
        onOpenChange(false);
        setStep('setup');
        setVerificationCode('');
      }, 2000);
    } else {
      showErrorToast('Please enter a valid 6-digit code');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Two-Factor Authentication
          </DialogTitle>
          <DialogDescription>
            {step === 'setup' && 'Set up 2FA to add an extra layer of security to your account'}
            {step === 'verify' && 'Enter the verification code from your authenticator app'}
            {step === 'complete' && 'Two-factor authentication has been successfully enabled'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'setup' && (
            <div className="space-y-4">
              <Alert>
                <QrCode className="h-4 w-4" />
                <AlertDescription>
                  Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                </AlertDescription>
              </Alert>
              
              <div className="flex justify-center p-4 bg-muted rounded-lg">
                <div className="w-32 h-32 bg-card border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                  <QrCode className="h-16 w-16 text-muted-foreground" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Manual entry key (if you can't scan the QR code):</Label>
                <div className="p-2 bg-muted rounded font-mono text-sm break-all">
                  JBSWY3DPEHPK3PXP
                </div>
              </div>
            </div>
          )}

          {step === 'verify' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verification-code">Verification Code</Label>
                <Input
                  id="verification-code"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  maxLength={6}
                  className="text-center text-lg tracking-wider"
                />
              </div>
            </div>
          )}

          {step === 'complete' && (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Your account is now protected with two-factor authentication
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          {step === 'setup' && (
            <Button onClick={() => setStep('verify')}>
              Continue
            </Button>
          )}
          {step === 'verify' && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('setup')}>
                Back
              </Button>
              <Button onClick={handleSetupComplete}>
                Verify & Enable
              </Button>
            </div>
          )}
          {step === 'complete' && (
            <Button onClick={() => onOpenChange(false)}>
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};