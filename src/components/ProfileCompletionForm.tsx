import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ArrowRight, User, Briefcase, Building, GraduationCap, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { validateProfileInput } from '@/utils/inputValidation';

interface ProfileData {
  employmentStatus: string;
  jobTitle: string;
  companyName: string;
  companySize: string;
  industry: string;
  yearsOfExperience: string;
  age: string;
  educationLevel: string;
  department: string;
  workLocation: string;
  heardAboutSource: string;
  primaryAiGoal: string;
  bio: string;
}

interface ProfileCompletionFormProps {
  onComplete: () => void;
}

const ProfileCompletionForm = ({ onComplete }: ProfileCompletionFormProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ProfileData>({
    employmentStatus: '',
    jobTitle: '',
    companyName: '',
    companySize: '',
    industry: '',
    yearsOfExperience: '',
    age: '',
    educationLevel: '',
    department: '',
    workLocation: '',
    heardAboutSource: '',
    primaryAiGoal: '',
    bio: ''
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const employmentStatuses = [
    { value: 'employed_full_time', label: 'Employed Full-time' },
    { value: 'employed_part_time', label: 'Employed Part-time' },
    { value: 'self_employed', label: 'Self-employed' },
    { value: 'freelancer', label: 'Freelancer' },
    { value: 'entrepreneur', label: 'Entrepreneur' },
    { value: 'student', label: 'Student' },
    { value: 'unemployed', label: 'Currently Unemployed' },
    { value: 'retired', label: 'Retired' },
    { value: 'other', label: 'Other' }
  ];

  const companySizes = [
    { value: 'solo', label: 'Just Me (1)' },
    { value: 'startup', label: 'Startup (2-10)' },
    { value: 'small', label: 'Small (11-50)' },
    { value: 'medium', label: 'Medium (51-200)' },
    { value: 'large', label: 'Large (201-1000)' },
    { value: 'enterprise', label: 'Enterprise (1000+)' }
  ];

  const industries = [
    { value: 'technology', label: 'Technology', emoji: '💻' },
    { value: 'healthcare', label: 'Healthcare', emoji: '🩺' },
    { value: 'finance', label: 'Finance & Banking', emoji: '💰' },
    { value: 'education', label: 'Education', emoji: '🎓' },
    { value: 'retail', label: 'Retail & E-commerce', emoji: '🛍️' },
    { value: 'consulting', label: 'Consulting', emoji: '👔' },
    { value: 'manufacturing', label: 'Manufacturing', emoji: '🏭' },
    { value: 'real_estate', label: 'Real Estate', emoji: '🏠' },
    { value: 'marketing', label: 'Marketing & Advertising', emoji: '📈' },
    { value: 'legal', label: 'Legal', emoji: '⚖️' },
    { value: 'media', label: 'Media & Entertainment', emoji: '🎬' },
    { value: 'nonprofit', label: 'Non-profit', emoji: '❤️' },
    { value: 'government', label: 'Government', emoji: '🏛️' },
    { value: 'other', label: 'Other', emoji: '🤷' }
  ];

  const educationLevels = [
    { value: 'high_school', label: 'High School' },
    { value: 'some_college', label: 'Some College' },
    { value: 'associate', label: 'Associate Degree' },
    { value: 'bachelor', label: 'Bachelor\'s Degree' },
    { value: 'master', label: 'Master\'s Degree' },
    { value: 'doctorate', label: 'Doctorate/PhD' },
    { value: 'other', label: 'Other' }
  ];

  const workLocations = [
    { value: 'office', label: 'Office-based' },
    { value: 'remote', label: 'Remote' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'field', label: 'Field work' },
    { value: 'travel', label: 'Frequent travel' }
  ];

  const heardAboutSources = [
    { value: 'social_media', label: 'Social Media' },
    { value: 'google_search', label: 'Google Search' },
    { value: 'friend_referral', label: 'Friend/Colleague Referral' },
    { value: 'blog_article', label: 'Blog Article' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'podcast', label: 'Podcast' },
    { value: 'newsletter', label: 'Newsletter' },
    { value: 'conference_event', label: 'Conference/Event' },
    { value: 'advertisement', label: 'Advertisement' },
    { value: 'other', label: 'Other' }
  ];

  const aiGoals = [
    { value: 'productivity', label: 'Increase Productivity' },
    { value: 'content_creation', label: 'Content Creation' },
    { value: 'business_automation', label: 'Business Automation' },
    { value: 'learning_development', label: 'Learning & Development' },
    { value: 'data_analysis', label: 'Data Analysis' },
    { value: 'creative_projects', label: 'Creative Projects' },
    { value: 'customer_service', label: 'Customer Service' },
    { value: 'project_management', label: 'Project Management' },
    { value: 'research', label: 'Research & Information Gathering' },
    { value: 'other', label: 'Other' }
  ];

  const updateFormData = (field: keyof ProfileData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('No user found');
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          employment_status: formData.employmentStatus,
          job_title: formData.jobTitle,
          company_name: formData.companyName,
          company_size: formData.companySize,
          industry: formData.industry,
          years_of_experience: formData.yearsOfExperience || null,
          age: formData.age || null,
          education_level: formData.educationLevel,
          department: formData.department,
          work_location: formData.workLocation,
          heard_about_source: formData.heardAboutSource,
          primary_ai_goal: formData.primaryAiGoal,
          bio: formData.bio,
          profile_completed: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Profile Complete!",
        description: "Your profile has been successfully updated.",
      });

      onComplete();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1: return formData.age !== '' && formData.employmentStatus !== '';
      case 2: return formData.industry !== '' && formData.educationLevel !== '';
      case 3: return true; // Job details are optional for some employment statuses
      case 4: return formData.heardAboutSource !== '' && formData.primaryAiGoal !== '';
      case 5: return true; // Bio is optional
      default: return false;
    }
  };

  const getStepIcon = (stepNumber: number) => {
    switch (stepNumber) {
      case 1: return <User className="h-5 w-5" />;
      case 2: return <GraduationCap className="h-5 w-5" />;
      case 3: return <Briefcase className="h-5 w-5" />;
      case 4: return <Target className="h-5 w-5" />;
      case 5: return <Building className="h-5 w-5" />;
      default: return <User className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    i <= step ? 'bg-black text-white' : 'bg-gray-300 text-gray-600'
                  } transition-colors`}
                >
                  {getStepIcon(i)}
                </div>
              ))}
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
            Complete Your Profile
          </CardTitle>
          <CardDescription className="text-lg text-gray-600">
            Help us personalize your AI experience with some basic information
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-8">
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="age" className="text-sm font-medium text-gray-900">
                    Age *
                  </Label>
                  <Select value={formData.age} onValueChange={(value) => updateFormData('age', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your age range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="18-25">18-25</SelectItem>
                      <SelectItem value="26-35">26-35</SelectItem>
                      <SelectItem value="36-45">36-45</SelectItem>
                      <SelectItem value="46-55">46-55</SelectItem>
                      <SelectItem value="56-65">56-65</SelectItem>
                      <SelectItem value="65+">65+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="employment-status" className="text-sm font-medium text-gray-900">
                    Employment Status *
                  </Label>
                  <Select value={formData.employmentStatus} onValueChange={(value) => updateFormData('employmentStatus', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your employment status" />
                    </SelectTrigger>
                    <SelectContent>
                      {employmentStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Education & Industry</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="education" className="text-sm font-medium text-gray-900">
                    Education Level *
                  </Label>
                  <Select value={formData.educationLevel} onValueChange={(value) => updateFormData('educationLevel', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your education level" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="industry" className="text-sm font-medium text-gray-900">
                    Industry *
                  </Label>
                  <Select value={formData.industry} onValueChange={(value) => updateFormData('industry', value)}>
                    <SelectTrigger className="mt-1">
                      {formData.industry ? (
                        <div className="flex items-center gap-2">
                          <span>{industries.find(i => i.value === formData.industry)?.emoji}</span>
                          <span>{industries.find(i => i.value === formData.industry)?.label}</span>
                        </div>
                      ) : (
                        <SelectValue placeholder="Select your industry" />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      {industries.map((industry) => (
                        <SelectItem key={industry.value} value={industry.value}>
                          <div className="flex items-center gap-2">
                            <span>{industry.emoji}</span>
                            <span>{industry.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Work Details</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="job-title" className="text-sm font-medium text-gray-900">
                    Job Title
                  </Label>
                  <Input
                    id="job-title"
                    type="text"
                    placeholder="e.g., Marketing Manager, Software Developer"
                    value={formData.jobTitle}
                    onChange={(e) => updateFormData('jobTitle', e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="company-name" className="text-sm font-medium text-gray-900">
                    Company Name
                  </Label>
                  <Input
                    id="company-name"
                    type="text"
                    placeholder="e.g., Acme Inc."
                    value={formData.companyName}
                    onChange={(e) => updateFormData('companyName', e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="company-size" className="text-sm font-medium text-gray-900">
                    Company Size
                  </Label>
                  <Select value={formData.companySize} onValueChange={(value) => updateFormData('companySize', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      {companySizes.map((size) => (
                        <SelectItem key={size.value} value={size.value}>
                          {size.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="years-experience" className="text-sm font-medium text-gray-900">
                    Years of Experience
                  </Label>
                  <Input
                    id="years-experience"
                    type="number"
                    placeholder="5"
                    value={formData.yearsOfExperience}
                    onChange={(e) => updateFormData('yearsOfExperience', e.target.value)}
                    className="mt-1"
                    min="0"
                    max="50"
                  />
                </div>

                <div>
                  <Label htmlFor="work-location" className="text-sm font-medium text-gray-900">
                    Work Location
                  </Label>
                  <Select value={formData.workLocation} onValueChange={(value) => updateFormData('workLocation', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select work location type" />
                    </SelectTrigger>
                    <SelectContent>
                      {workLocations.map((location) => (
                        <SelectItem key={location.value} value={location.value}>
                          {location.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">About Pidrai</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="heard-about" className="text-sm font-medium text-gray-900">
                    Where did you hear about Pidrai? *
                  </Label>
                  <Select value={formData.heardAboutSource} onValueChange={(value) => updateFormData('heardAboutSource', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select how you found us" />
                    </SelectTrigger>
                    <SelectContent>
                      {heardAboutSources.map((source) => (
                        <SelectItem key={source.value} value={source.value}>
                          {source.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="ai-goal" className="text-sm font-medium text-gray-900">
                    What do you mainly want to do with AI? *
                  </Label>
                  <Select value={formData.primaryAiGoal} onValueChange={(value) => updateFormData('primaryAiGoal', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your primary AI goal" />
                    </SelectTrigger>
                    <SelectContent>
                      {aiGoals.map((goal) => (
                        <SelectItem key={goal.value} value={goal.value}>
                          {goal.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Tell Us About Yourself</h3>
              
              <div>
                <Label htmlFor="bio" className="text-sm font-medium text-gray-900">
                  Bio (Optional)
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Tell us a bit about yourself, your goals, or what you hope to achieve with AI..."
                  value={formData.bio}
                  onChange={(e) => {
                    const validation = validateProfileInput(e.target.value, 'bio');
                    if (validation.isValid) {
                      updateFormData('bio', validation.sanitizedInput || e.target.value);
                    } else {
                      toast({
                        title: "Invalid Input",
                        description: validation.message,
                        variant: "destructive"
                      });
                    }
                  }}
                  className="mt-1 min-h-[120px]"
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.bio.length}/500 characters
                </p>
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
              Previous
            </Button>
            
            <Button
              onClick={handleNext}
              disabled={!canProceed() || loading}
              className="flex items-center gap-2 bg-black hover:bg-gray-800"
            >
              {step === 5 ? (
                loading ? 'Completing...' : 'Complete Profile'
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileCompletionForm;
