"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { useAuthStore } from "@/store/auth-store";
import { BookOpen, Users, FileCheck, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const statsCards = [
  {
    title: "Total Courses",
    value: "8",
    description: "3 active this semester",
    icon: BookOpen,
  },
  {
    title: "Total Students",
    value: "245",
    description: "Across all courses",
    icon: Users,
  },
  {
    title: "Pending Grading",
    value: "23",
    description: "Assignments to review",
    icon: FileCheck,
  },
  {
    title: "Avg. Engagement",
    value: "87%",
    description: "Student participation rate",
    icon: TrendingUp,
  },
];

export default function InstructorDashboard() {
  const { user } = useAuthStore();

  return (
    <DashboardLayout role="instructor">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Welcome, Professor {user?.name}!</h2>
          <p className="text-muted-foreground">Here&apos;s an overview of your courses and students.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statsCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Courses & Grading */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>My Courses</CardTitle>
              <CardDescription>Courses you&apos;re teaching this semester</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Introduction to Programming</p>
                    <p className="text-xs text-muted-foreground">45 students • CS101</p>
                  </div>
                  <Button size="sm" variant="outline">Manage</Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Data Structures</p>
                    <p className="text-xs text-muted-foreground">38 students • CS201</p>
                  </div>
                  <Button size="sm" variant="outline">Manage</Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Web Development</p>
                    <p className="text-xs text-muted-foreground">52 students • CS301</p>
                  </div>
                  <Button size="sm" variant="outline">Manage</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions</CardTitle>
              <CardDescription>Assignments waiting for grading</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Database Assignment 3</p>
                    <p className="text-xs text-muted-foreground">12 submissions</p>
                  </div>
                  <Button size="sm">Grade</Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Programming Project 2</p>
                    <p className="text-xs text-muted-foreground">8 submissions</p>
                  </div>
                  <Button size="sm">Grade</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
