import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '@/components/layout';
import { NotificationItem } from '@/components/notifications';

const Notifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Mock notifications data - in a real app, this would come from your backend
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to PIDRAI!",
      message: "Start your AI journey with our powerful tools. Explore Pi for project management and Dra for creative assistance.",
      time: "2 hours ago",
      unread: true,
      type: "welcome"
    },
    {
      id: 2,
      title: "New AI Feature Available",
      message: "Check out the updated Pi assistant with enhanced capabilities including better project tracking and team collaboration.",
      time: "1 day ago",
      unread: false,
      type: "feature"
    },
    {
      id: 3,
      title: "Subscription Updated",
      message: "Your Pidra Orchestrator plan subscription has been successfully updated. You now have access to advanced project management features.",
      time: "3 days ago",
      unread: false,
      type: "subscription"
    },
    {
      id: 4,
      title: "Weekly AI Tips",
      message: "Discover 5 new ways to optimize your prompts for better AI responses. Check out our latest prompt guide.",
      time: "1 week ago",
      unread: false,
      type: "tips"
    }
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, unread: false } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'welcome': return 'bg-blue-100 text-blue-800';
      case 'feature': return 'bg-green-100 text-green-800';
      case 'subscription': return 'bg-purple-100 text-purple-800';
      case 'tips': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <PageLayout 
        title="Notifications"
        description="Stay updated with your latest notifications"
        metaTitle="Notifications - PIDRAI AI Platform"
        metaDescription="View and manage your notifications from the PIDRAI AI platform."
        className="bg-gradient-to-br from-gray-900 to-gray-800"
      >
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="text-center py-12">
            <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Sign in to view notifications</h2>
            <p className="text-gray-300 mb-6">You need to be logged in to access your notifications.</p>
            <Button onClick={() => navigate('/auth')}>Sign In</Button>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout 
      title="Notifications"
      description={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : "Stay updated with your latest notifications"}
      metaTitle="Notifications - PIDRAI AI Platform"
      metaDescription="View and manage your notifications from the PIDRAI AI platform."
      showBackButton={true}
      className="bg-gradient-to-br from-gray-900 to-gray-800"
    >
      <div className="flex items-center justify-between mb-6">
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={markAllAsRead}
            className="text-sm bg-gray-700 border-gray-600 hover:bg-gray-600 text-white ml-auto"
          >
            <Check className="h-4 w-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={markAsRead}
              onDelete={deleteNotification}
            />
          ))
        ) : (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">No notifications</h2>
              <p className="text-gray-300">You're all caught up! Check back later for updates.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </PageLayout>
  );
};

export default Notifications;
