"use client";

import { useState } from "react";
import { Bell, Mail, Check, Trash2, Filter } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface Notification {
  id: string;
  type: "announcement" | "assignment" | "grade" | "message" | "system";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  courseId?: string;
}

const sampleNotifications: Notification[] = [
  {
    id: "1",
    type: "announcement",
    title: "New Course Material Available",
    message: "Professor Smith has uploaded new lecture slides for Introduction to Programming.",
    timestamp: "2024-04-15T10:30:00",
    isRead: false,
    courseId: "1",
  },
  {
    id: "2",
    type: "assignment",
    title: "Assignment Due Soon",
    message: "Database Design Project is due in 2 days. Make sure to submit on time.",
    timestamp: "2024-04-15T09:00:00",
    isRead: false,
    courseId: "2",
  },
  {
    id: "3",
    type: "grade",
    title: "Grade Published",
    message: "Your Algorithm Analysis Report has been graded. You scored 88/95.",
    timestamp: "2024-04-14T16:45:00",
    isRead: true,
    courseId: "3",
  },
  {
    id: "4",
    type: "message",
    title: "New Message from Instructor",
    message: "Dr. Johnson sent you a message regarding your project proposal.",
    timestamp: "2024-04-14T14:20:00",
    isRead: true,
  },
  {
    id: "5",
    type: "system",
    title: "System Maintenance Scheduled",
    message: "The LMS will be undergoing maintenance on April 20th from 2-4 AM.",
    timestamp: "2024-04-13T08:00:00",
    isRead: true,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.isRead;
    return true;
  });

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getTypeIcon = (type: Notification["type"]) => {
    switch (type) {
      case "announcement":
        return <Bell className="h-4 w-4 text-blue-600" />;
      case "assignment":
        return <Mail className="h-4 w-4 text-yellow-600" />;
      case "grade":
        return <Check className="h-4 w-4 text-green-600" />;
      case "message":
        return <Mail className="h-4 w-4 text-purple-600" />;
      case "system":
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Notifications</h2>
            <p className="text-muted-foreground">
              Stay updated with your courses and assignments
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All ({notifications.length})
          </Button>
          <Button
            variant={filter === "unread" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("unread")}
          >
            Unread ({unreadCount})
          </Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`transition-colors ${
                !notification.isRead ? "border-primary bg-primary/5" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    {getTypeIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{notification.title}</h3>
                      <span className="text-xs text-muted-foreground">
                        {new Date(notification.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{notification.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Mark as read
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNotification(notification.id)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredNotifications.length === 0 && (
            <div className="text-center py-12">
              <Bell className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No notifications</h3>
              <p className="text-muted-foreground">
                {filter === "unread"
                  ? "All notifications have been read"
                  : "You're all caught up!"}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
