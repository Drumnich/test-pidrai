import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Trash2 } from 'lucide-react';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  type: string;
}

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
  onDelete: (id: number) => void;
}

const getTypeColor = (type: string) => {
  switch (type) {
    case 'welcome': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    case 'feature': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
    case 'subscription': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    case 'tips': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  }
};

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead,
  onDelete
}) => {
  return (
    <Card
      className={`transition-all duration-200 hover:shadow-md bg-gray-800 border-gray-700 ${
        notification.unread ? 'border-l-4 border-l-blue-500 bg-blue-950/30' : ''
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="font-semibold text-white">{notification.title}</h3>
              {notification.unread && (
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              )}
              <Badge variant="secondary" className={getTypeColor(notification.type)}>
                {notification.type}
              </Badge>
            </div>
            <p className="text-gray-300 mb-3">{notification.message}</p>
            <p className="text-sm text-gray-400">{notification.time}</p>
          </div>
          
          <div className="flex items-center space-x-2 ml-4">
            {notification.unread && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMarkAsRead(notification.id)}
                className="text-blue-400 hover:text-blue-300 hover:bg-blue-950/30"
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(notification.id)}
              className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationItem;