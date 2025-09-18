import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { User, Lock, Camera, Save, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ProfileData {
  first_name: string;
  last_name: string;
  email: string;
  employment_status: string;
  job_title: string;
  company_name: string;
  company_size: string;
  industry: string;
  years_of_experience: string | null;
  age: string;
  education_level: string;
  department: string;
  work_location: string;
  heard_about_source: string;
  primary_ai_goal: string;
  bio: string;
  avatar_url: string;
}

const UserProfile = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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

  const ageRanges = [
    { value: '18-25', label: '18-25' },
    { value: '26-35', label: '26-35' },
    { value: '36-45', label: '36-45' },
    { value: '46-55', label: '46-55' },
    { value: '56-65', label: '56-65' },
    { value: '65+', label: '65+' }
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

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) {
        throw error;
      }

      if (data) {
        setProfile({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
          employment_status: data.employment_status || '',
          job_title: data.job_title || '',
          company_name: data.company_name || '',
          company_size: data.company_size || '',
          industry: data.industry || '',
          years_of_experience: data.years_of_experience || '',
          age: data.age || '',
          education_level: data.education_level || '',
          department: data.department || '',
          work_location: data.work_location || '',
          heard_about_source: data.heard_about_source || '',
          primary_ai_goal: data.primary_ai_goal || '',
          bio: data.bio || '',
          avatar_url: data.avatar_url || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile data.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file.",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image must be smaller than 2MB.",
        variant: "destructive"
      });
      return;
    }

    setUploadingPhoto(true);

    try {
      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}_${Date.now()}.${fileExt}`;
      
      // For now, we'll use a placeholder approach since storage isn't set up
      // In a real implementation, you would upload to Supabase Storage
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        
        // Update profile with the data URL (in production, use actual storage URL)
        const { error } = await supabase
          .from('profiles')
          .update({ avatar_url: dataUrl })
          .eq('id', user.id);

        if (error) {
          throw error;
        }

        setProfile(prev => prev ? { ...prev, avatar_url: dataUrl } : null);
        
        toast({
          title: "Success",
          description: "Profile photo updated successfully.",
        });

        // Force a page refresh to update header avatar
        window.location.reload();
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error updating photo:', error);
      toast({
        title: "Error",
        description: "Failed to update profile photo.",
        variant: "destructive"
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleChangePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const updateProfile = async () => {
    if (!profile || !user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: profile.first_name,
          last_name: profile.last_name,
          employment_status: profile.employment_status,
          job_title: profile.job_title,
          company_name: profile.company_name,
          company_size: profile.company_size,
          industry: profile.industry,
          years_of_experience: profile.years_of_experience,
          age: profile.age,
          education_level: profile.education_level,
          department: profile.department,
          work_location: profile.work_location,
          heard_about_source: profile.heard_about_source,
          primary_ai_goal: profile.primary_ai_goal,
          bio: profile.bio,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: "Profile updated successfully.",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords don't match.",
        variant: "destructive"
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long.",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) {
        throw error;
      }

      toast({
        title: "Success",
        description: "Password updated successfully.",
      });

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error updating password:', error);
      toast({
        title: "Error",
        description: "Failed to update password.",
        variant: "destructive"
      });
    }
  };

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-300">Please sign in to view your profile.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-300">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-300">Profile not found.</p>
      </div>
    );
  }

  const initials = `${profile.first_name?.charAt(0) || ''}${profile.last_name?.charAt(0) || ''}`.toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U';

  const selectedJobTitle = jobTitles.find(j => j.value === profile.job_title);
  const selectedIndustry = industries.find(i => i.value === profile.industry);
  const selectedSource = heardAboutSources.find(s => s.value === profile.heard_about_source);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />
      
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-800 border border-gray-700 rounded-lg p-1">
          <TabsTrigger 
            value="profile" 
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white bg-transparent text-gray-300 hover:bg-gray-700 rounded-md transition-all duration-200"
          >
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger 
            value="security" 
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white bg-transparent text-gray-300 hover:bg-gray-700 rounded-md transition-all duration-200"
          >
            <Lock className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger 
            value="account" 
            className="data-[state=active]:bg-purple-600 data-[state=active]:text-white bg-transparent text-gray-300 hover:bg-gray-700 rounded-md transition-all duration-200"
          >
            <Mail className="h-4 w-4 mr-2" />
            Account
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="bg-gray-800 border border-gray-700">
            <CardHeader className="bg-gray-800 border-b border-gray-700">
              <CardTitle className="text-white">Profile Information</CardTitle>
              <CardDescription className="text-gray-300">
                Update your personal information and preferences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 bg-gray-800 text-white">
              {/* Profile Picture Section */}
              <div className="flex items-center space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.avatar_url} alt={profile.first_name || ''} />
                  <AvatarFallback className="text-lg bg-purple-600 text-white">{initials}</AvatarFallback>
                </Avatar>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="bg-gray-700 border-gray-600 hover:bg-gray-600 text-white"
                  onClick={handleChangePhotoClick}
                  disabled={uploadingPhoto}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {uploadingPhoto ? 'Uploading...' : 'Change Photo'}
                </Button>
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name" className="text-gray-200">First Name</Label>
                  <Input
                    id="first_name"
                    value={profile.first_name}
                    onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                    className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name" className="text-gray-200">Last Name</Label>
                  <Input
                    id="last_name"
                    value={profile.last_name}
                    onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                    className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email</Label>
                <Input
                  id="email"
                  value={profile.email}
                  disabled
                  className="w-full bg-gray-600 border-gray-600 text-gray-300"
                />
                <p className="text-xs text-gray-400">
                  Email cannot be changed from this interface
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="text-gray-200">Age</Label>
                <Select value={profile.age || ''} onValueChange={(value) => setProfile({ ...profile, age: value })}>
                  <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
                    <SelectValue placeholder="Select age range" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {ageRanges.map((age) => (
                      <SelectItem key={age.value} value={age.value} className="text-white hover:bg-gray-600">
                        {age.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Employment Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="job_title" className="text-gray-200">Job Title</Label>
                  <Select value={profile.job_title} onValueChange={(value) => setProfile({ ...profile, job_title: value })}>
                    <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
                      {selectedJobTitle ? (
                        <div className="flex items-center gap-2">
                          <span>{selectedJobTitle.emoji}</span>
                          <span>{selectedJobTitle.label}</span>
                        </div>
                      ) : (
                        <SelectValue placeholder="Select job title" />
                      )}
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {jobTitles.map((title) => (
                        <SelectItem key={title.value} value={title.value} className="text-white hover:bg-gray-600">
                          <div className="flex items-center gap-2">
                            <span>{title.emoji}</span>
                            <span>{title.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_name" className="text-gray-200">Company</Label>
                  <Input
                    id="company_name"
                    value={profile.company_name}
                    onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                    className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry" className="text-gray-200">Industry</Label>
                  <Select value={profile.industry} onValueChange={(value) => setProfile({ ...profile, industry: value })}>
                    <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
                      {selectedIndustry ? (
                        <div className="flex items-center gap-2">
                          <span>{selectedIndustry.emoji}</span>
                          <span>{selectedIndustry.label}</span>
                        </div>
                      ) : (
                        <SelectValue placeholder="Select industry" />
                      )}
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {industries.map((industry) => (
                        <SelectItem key={industry.value} value={industry.value} className="text-white hover:bg-gray-600">
                          <div className="flex items-center gap-2">
                            <span>{industry.emoji}</span>
                            <span>{industry.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="years_experience" className="text-gray-200">Years of Experience</Label>
                  <Select value={profile.years_of_experience || ''} onValueChange={(value) => setProfile({ ...profile, years_of_experience: value })}>
                    <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-700 border-gray-600">
                      {yearsOfExperience.map((exp) => (
                        <SelectItem key={exp.value} value={exp.value} className="text-white hover:bg-gray-600">
                          {exp.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="heard_about_source" className="text-gray-200">Where did you hear about us?</Label>
                <Select value={profile.heard_about_source} onValueChange={(value) => setProfile({ ...profile, heard_about_source: value })}>
                  <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
                    {selectedSource ? (
                      <div className="flex items-center gap-2">
                        {'logo' in selectedSource && selectedSource.logo ? (
                          <img src={selectedSource.logo} alt={selectedSource.label} className="w-5 h-5 object-contain" />
                        ) : 'emoji' in selectedSource && selectedSource.emoji ? (
                          <span>{selectedSource.emoji}</span>
                        ) : null}
                        <span>{selectedSource.label}</span>
                      </div>
                    ) : (
                      <SelectValue placeholder="Select how you found us" />
                    )}
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {heardAboutSources.map((source) => (
                      <SelectItem key={source.value} value={source.value} className="text-white hover:bg-gray-600">
                        <div className="flex items-center gap-2">
                          {'logo' in source && source.logo ? (
                            <img src={source.logo} alt={source.label} className="w-5 h-5 object-contain" />
                          ) : 'emoji' in source && source.emoji ? (
                            <span>{source.emoji}</span>
                          ) : null}
                          <span>{source.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="primary_ai_goal" className="text-gray-200">What do you want to achieve with AI?</Label>
                <Input
                  id="primary_ai_goal"
                  value={profile.primary_ai_goal}
                  onChange={(e) => setProfile({ ...profile, primary_ai_goal: e.target.value })}
                  className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-gray-200">Bio</Label>
                <Textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  className="w-full min-h-[100px] bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                />
              </div>

              <Button onClick={updateProfile} disabled={saving} className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white">
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="bg-gray-800 border border-gray-700">
            <CardHeader className="bg-gray-800 border-b border-gray-700">
              <CardTitle className="text-white">Security Settings</CardTitle>
              <CardDescription className="text-gray-300">
                Manage your account security and password.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 bg-gray-800">
              <div className="space-y-2">
                <Label htmlFor="current_password" className="text-gray-200">Current Password</Label>
                <Input
                  id="current_password"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new_password" className="text-gray-200">New Password</Label>
                <Input
                  id="new_password"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm_password" className="text-gray-200">Confirm New Password</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full bg-gray-700 border-gray-600 focus:border-purple-500 focus:ring-purple-500 text-white placeholder-gray-400"
                />
              </div>
              <Button onClick={changePassword} className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white">
                <Lock className="h-4 w-4 mr-2" />
                Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <Card className="bg-gray-800 border border-gray-700">
            <CardHeader className="bg-gray-800 border-b border-gray-700">
              <CardTitle className="text-white">Account Management</CardTitle>
              <CardDescription className="text-gray-300">
                Manage your account settings and preferences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 bg-gray-800">
              <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg bg-gray-700">
                <div>
                  <h4 className="font-medium text-white">Account Status</h4>
                  <p className="text-sm text-gray-300">Your account is active</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              
              <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg bg-gray-700">
                <div>
                  <h4 className="font-medium text-white">Email Verified</h4>
                  <p className="text-sm text-gray-300">{profile.email}</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>

              <div className="pt-4 border-t border-gray-700">
                <Button onClick={signOut} className="w-full md:w-auto bg-purple-600 hover:bg-purple-700 text-white">
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserProfile;
