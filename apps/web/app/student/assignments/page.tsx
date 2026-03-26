"use client";

import { useState } from "react";
import { FileText, Clock, CheckCircle, AlertCircle, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  points: number;
  status: "pending" | "submitted" | "graded" | "late";
  grade?: number;
  feedback?: string;
}

const sampleAssignments: Assignment[] = [
  {
    id: "1",
    title: "Database Design Project",
    description: "Design a normalized database schema for an e-commerce platform.",
    dueDate: "2024-04-15T23:59:00",
    points: 100,
    status: "pending",
  },
  {
    id: "2",
    title: "API Implementation",
    description: "Build a RESTful API with authentication and CRUD operations.",
    dueDate: "2024-04-10T23:59:00",
    points: 80,
    status: "submitted",
  },
  {
    id: "3",
    title: "Algorithm Analysis Report",
    description: "Analyze time and space complexity of sorting algorithms.",
    dueDate: "2024-04-01T23:59:00",
    points: 95,
    status: "graded",
    grade: 88,
    feedback: "Good analysis. Consider adding more examples.",
  },
  {
    id: "4",
    title: "Week 5 Programming Exercise",
    description: "Complete the coding challenges from Chapter 5.",
    dueDate: "2024-04-08T23:59:00",
    points: 50,
    status: "late",
  },
];

export default function AssignmentsPage() {
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  const getStatusIcon = (status: Assignment["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "submitted":
        return <FileText className="h-4 w-4 text-blue-600" />;
      case "graded":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "late":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusLabel = (status: Assignment["status"]) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Assignments</h2>
          <p className="text-muted-foreground">View and submit your assignments</p>
        </div>

        {/* Assignments Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {sampleAssignments.map((assignment) => (
            <Card key={assignment.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(assignment.status)}
                    <span className="text-sm font-medium capitalize">{getStatusLabel(assignment.status)}</span>
                  </div>
                  {assignment.grade && (
                    <span className="text-lg font-bold text-primary">{assignment.grade}/{assignment.points}</span>
                  )}
                </div>
                <CardTitle className="text-xl">{assignment.title}</CardTitle>
                <CardDescription className="line-clamp-2">{assignment.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    Due: {formatDate(assignment.dueDate)}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    Points: {assignment.points}
                  </div>
                </div>
                {assignment.feedback && (
                  <div className="mt-4 p-3 bg-muted rounded-md">
                    <p className="text-sm font-medium">Feedback:</p>
                    <p className="text-sm text-muted-foreground">{assignment.feedback}</p>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                {assignment.status === "pending" && (
                  <Button className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Submit Assignment
                  </Button>
                )}
                {assignment.status === "submitted" && (
                  <Button variant="outline" className="w-full">
                    View Submission
                  </Button>
                )}
                {assignment.status === "graded" && (
                  <Button variant="outline" className="w-full">
                    View Details
                  </Button>
                )}
                {assignment.status === "late" && (
                  <Button variant="destructive" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Submit Late
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
