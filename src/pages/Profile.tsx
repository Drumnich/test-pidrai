
import React from 'react';
import UserProfile from '@/components/UserProfile';
import { PageLayout } from '@/components/layout';

const Profile = () => {
  return (
    <PageLayout 
      title="Profile"
      description="Manage your personal information and account details"
      metaTitle="User Profile - PIDRAI AI Platform"
      metaDescription="Manage your personal information, account settings, and preferences on the PIDRAI AI platform."
    >
      <UserProfile />
    </PageLayout>
  );
};

export default Profile;
