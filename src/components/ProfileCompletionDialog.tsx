import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User } from '@supabase/supabase-js';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

interface ProfileCompletionDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
}

const formSchema = z.object({
  first_name: z.string().min(1, { message: 'First name is required.' }),
  last_name: z.string().min(1, { message: 'Last name is required.' }),
  job_title: z.string().min(1, { message: 'Job title is required.' }),
  company_name: z.string().min(1, { message: 'Company is required.' }),
  industry: z.string().min(1, { message: 'Industry is required.' }),
  years_of_experience: z.string().min(1, { message: 'Years of experience is required.' }),
  heard_about_source: z.string().min(1, { message: 'This field is required.' }),
});

const jobTitles = [
    { value: 'software_engineer', label: 'Software Engineer', emoji: '💻' },
    { value: 'data_scientist', label: 'Data Scientist', emoji: '📊' },
    { value: 'product_manager', label: 'Product Manager', emoji: '🚀' },
    { value: 'marketing_manager', label: 'Marketing Manager', emoji: '📈' },
    { value: 'sales_representative', label: 'Sales Representative', emoji: '💼' },
    { value: 'business_analyst', label: 'Business Analyst', emoji: '🧐' },
    { value: 'designer', label: 'Designer', emoji: '🎨' },
    { value: 'consultant', label: 'Consultant', emoji: '👔' },
    { value: 'teacher', label: 'Teacher', emoji: '👩‍🏫' },
    { value: 'manager', label: 'Manager', emoji: '👨‍💼' },
    { value: 'director', label: 'Director', emoji: '👑' },
    { value: 'ceo', label: 'CEO', emoji: '🏢' },
    { value: 'founder', label: 'Founder', emoji: '💡' },
    { value: 'freelancer', label: 'Freelancer', emoji: '👨‍💻' },
    { value: 'student', label: 'Student', emoji: '🎓' },
    { value: 'other', label: 'Other', emoji: '🤷' }
];

const industries = [
    { value: 'technology', label: 'Technology', emoji: '💻' },
    { value: 'healthcare', label: 'Healthcare', emoji: '🩺' },
    { value: 'finance', label: 'Finance & Banking', emoji: '💰' },
    { value: 'education', label: 'Education', emoji: '🎓' },
    { value: 'retail', label: 'Retail & E-commerce', emoji: '🛍️' },
    { value: 'consulting', label: 'Consulting', emoji: '👔' },
    { value: 'media', label: 'Media & Entertainment', emoji: '🎬' },
    { value: 'real_estate', label: 'Real Estate', emoji: '🏠' },
    { value: 'other', label: 'Other', emoji: '🤷' },
    { value: 'manufacturing', label: 'Manufacturing', emoji: '🏭' },
    { value: 'marketing', label: 'Marketing & Advertising', emoji: '📈' },
    { value: 'legal', label: 'Legal', emoji: '⚖️' },
    { value: 'nonprofit', label: 'Non-profit', emoji: '❤️' },
    { value: 'government', label: 'Government', emoji: '🏛️' }
];

const yearsOfExperience = [
    { value: '0', label: 'No experience' },
    { value: '1', label: '1 year' },
    { value: '2', label: '2 years' },
    { value: '3', label: '3 years' },
    { value: '4', label: '4 years' },
    { value: '5', label: '5 years' },
    { value: '6-10', label: '6-10 years' },
    { value: '11-15', label: '11-15 years' },
    { value: '16-20', label: '16-20 years' },
    { value: '20+', label: '20+ years' }
];

const heardAboutSources = [
    { value: 'instagram', label: 'Instagram', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png' },
    { value: 'facebook', label: 'Facebook', logo: 'https://www.facebook.com/favicon.ico' },
    { value: 'tiktok', label: 'TikTok', logo: 'https://www.tiktok.com/favicon.ico' },
    { value: 'google', label: 'Google', logo: 'https://www.google.com/favicon.ico' },
    { value: 'linkedin', label: 'LinkedIn', logo: 'https://www.linkedin.com/favicon.ico' },
    { value: 'youtube', label: 'YouTube', logo: '/lovable-uploads/788c2a6b-e8f2-4053-afb7-6a4922b13efe.png' },
    { value: 'twitter', label: 'Twitter/X', logo: '/lovable-uploads/d534b2c7-b027-4842-a5c8-254a55ee61f0.png' },
    { value: 'discord', label: 'Discord', emoji: '🎮' },
    { value: 'reddit', label: 'Reddit', emoji: '👽' },
    { value: 'twitch', label: 'Twitch', emoji: '🎥' },
    { value: 'pinterest', label: 'Pinterest', emoji: '📌' },
    { value: 'friends', label: 'Friends', emoji: '🧑‍🤝‍🧑' },
    { value: 'colleagues', label: 'Colleagues', emoji: '🧑‍💼' },
];

export function ProfileCompletionDialog({ user, open, onOpenChange, onComplete }: ProfileCompletionDialogProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = React.useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      first_name: user.user_metadata?.first_name || '',
      last_name: user.user_metadata?.last_name || '',
      job_title: '',
      company_name: '',
      industry: '',
      years_of_experience: '',
      heard_about_source: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        first_name: values.first_name,
        last_name: values.last_name,
        job_title: values.job_title,
        company_name: values.company_name,
        industry: values.industry,
        years_of_experience: values.years_of_experience,
        heard_about_source: values.heard_about_source,
        profile_completed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    setIsSaving(false);

    if (error) {
      toast({
        title: 'Error',
        description: 'There was a problem saving your profile. Please try again.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success!',
        description: 'Your profile has been updated.',
      });
      onComplete();
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            Tell us a bit about yourself to get the best experience.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your first name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="job_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Title</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your job title" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {jobTitles.map((title) => (
                        <SelectItem key={title.value} value={title.value}>
                          {title.emoji} {title.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company</FormLabel>
                  <FormControl>
                    <Input placeholder="Your company name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="industry"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Industry</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {industries.map((industry) => (
                        <SelectItem key={industry.value} value={industry.value}>
                          {industry.emoji} {industry.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="years_of_experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Years of Experience</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your years of experience" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {yearsOfExperience.map((exp) => (
                        <SelectItem key={exp.value} value={exp.value}>
                          {exp.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="heard_about_source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Where did you hear about us?</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an option" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {heardAboutSources.map((source) => (
                        <SelectItem key={source.value} value={source.value}>
                          {'logo' in source && source.logo ? (
                            <>
                              <img src={source.logo} alt={source.label} className="w-5 h-5 object-contain inline mr-2" />
                              {source.label}
                            </>
                          ) : 'emoji' in source && source.emoji ? (
                            <>
                              {source.emoji} {source.label}
                            </>
                          ) : (
                            source.label
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save and Continue
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
