
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowRight, ArrowLeft } from 'lucide-react';

interface OnboardingData {
  role: string;
  industry: string;
  useCase: string;
  experience: string;
}

interface PersonalizedOnboardingProps {
  onComplete: (data: OnboardingData) => void;
}

const PersonalizedOnboarding = ({ onComplete }: PersonalizedOnboardingProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    role: '',
    industry: '',
    useCase: '',
    experience: ''
  });

  const roles = [
    { value: 'marketing_manager', label: 'Marketing Manager', description: 'Content creation, campaigns, social media' },
    { value: 'small_business_owner', label: 'Small Business Owner', description: 'Operations, growth, automation' },
    { value: 'content_creator', label: 'Content Creator', description: 'Videos, blogs, social content' },
    { value: 'consultant', label: 'Consultant', description: 'Client work, presentations, analysis' },
    { value: 'startup_founder', label: 'Startup Founder', description: 'Product development, fundraising' },
    { value: 'freelancer', label: 'Freelancer', description: 'Client projects, portfolio building' },
    { value: 'other', label: 'Other', description: 'Tell us more about your role' }
  ];

  const industries = [
    { value: 'technology', label: 'Technology' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'finance', label: 'Finance & Banking' },
    { value: 'education', label: 'Education' },
    { value: 'retail', label: 'Retail & E-commerce' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'media', label: 'Media & Entertainment' },
    { value: 'real_estate', label: 'Real Estate' },
    { value: 'other', label: 'Other' }
  ];

  const useCases = [
    { value: 'content_creation', label: 'Content Creation', description: 'Blogs, social media, marketing materials' },
    { value: 'business_automation', label: 'Business Automation', description: 'Workflows, CRM, client management' },
    { value: 'project_management', label: 'Project Management', description: 'Planning, execution, team coordination' },
    { value: 'data_analysis', label: 'Data Analysis', description: 'Reports, insights, decision making' },
    { value: 'client_communication', label: 'Client Communication', description: 'Follow-ups, proposals, support' },
    { value: 'creative_projects', label: 'Creative Projects', description: 'Design, video, audio, websites' }
  ];

  const experienceLevels = [
    { value: 'beginner', label: 'Beginner', description: 'New to AI, need guidance' },
    { value: 'intermediate', label: 'Intermediate', description: 'Some AI experience, want to improve' },
    { value: 'advanced', label: 'Advanced', description: 'Experienced, looking for optimization' }
  ];

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete(formData);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const updateFormData = (field: keyof OnboardingData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1: return formData.role !== '';
      case 2: return formData.industry !== '';
      case 3: return formData.useCase !== '';
      case 4: return formData.experience !== '';
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="flex space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i <= step ? 'bg-blue-600' : 'bg-gray-300'
                  } transition-colors`}
                />
              ))}
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            Personalize Your AI Journey
          </CardTitle>
          <CardDescription className="text-lg text-gray-600">
            Help us tailor AI Bosqu Drum to your specific needs
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">What's your role?</h3>
                <RadioGroup value={formData.role} onValueChange={(value) => updateFormData('role', value)}>
                  <div className="space-y-3">
                    {roles.map((role) => (
                      <div key={role.value} className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors">
                        <RadioGroupItem value={role.value} id={role.value} className="mt-1" />
                        <Label htmlFor={role.value} className="flex-1 cursor-pointer">
                          <div className="font-medium text-gray-900">{role.label}</div>
                          <div className="text-sm text-gray-600">{role.description}</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Which industry do you work in?</h3>
                <RadioGroup value={formData.industry} onValueChange={(value) => updateFormData('industry', value)}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {industries.map((industry) => (
                      <div key={industry.value} className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors">
                        <RadioGroupItem value={industry.value} id={industry.value} />
                        <Label htmlFor={industry.value} className="cursor-pointer font-medium text-gray-900">
                          {industry.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">What's your primary use case?</h3>
                <RadioGroup value={formData.useCase} onValueChange={(value) => updateFormData('useCase', value)}>
                  <div className="space-y-3">
                    {useCases.map((useCase) => (
                      <div key={useCase.value} className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors">
                        <RadioGroupItem value={useCase.value} id={useCase.value} className="mt-1" />
                        <Label htmlFor={useCase.value} className="flex-1 cursor-pointer">
                          <div className="font-medium text-gray-900">{useCase.label}</div>
                          <div className="text-sm text-gray-600">{useCase.description}</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">What's your AI experience level?</h3>
                <RadioGroup value={formData.experience} onValueChange={(value) => updateFormData('experience', value)}>
                  <div className="space-y-3">
                    {experienceLevels.map((level) => (
                      <div key={level.value} className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors">
                        <RadioGroupItem value={level.value} id={level.value} className="mt-1" />
                        <Label htmlFor={level.value} className="flex-1 cursor-pointer">
                          <div className="font-medium text-gray-900">{level.label}</div>
                          <div className="text-sm text-gray-600">{level.description}</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={step === 1}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800"
            >
              {step === 4 ? 'Complete Setup' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonalizedOnboarding;
