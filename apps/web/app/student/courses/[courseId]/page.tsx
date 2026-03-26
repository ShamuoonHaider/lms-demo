"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Play, FileText, CheckCircle, Circle, Lock, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface Lesson {
  id: string;
  title: string;
  type: "video" | "text" | "quiz" | "assignment";
  duration?: string;
  isCompleted: boolean;
  isLocked: boolean;
}

interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

const sampleModules: Module[] = [
  {
    id: "1",
    title: "Module 1: Getting Started",
    description: "Introduction to programming concepts",
    lessons: [
      { id: "1", title: "Welcome to Programming", type: "video", duration: "15:00", isCompleted: true, isLocked: false },
      { id: "2", title: "Setting Up Your Environment", type: "video", duration: "20:00", isCompleted: true, isLocked: false },
      { id: "3", title: "Your First Program", type: "text", duration: "10 min read", isCompleted: false, isLocked: false },
    ],
  },
  {
    id: "2",
    title: "Module 2: Variables and Data Types",
    description: "Understanding variables, types, and operations",
    lessons: [
      { id: "4", title: "Introduction to Variables", type: "video", duration: "18:00", isCompleted: false, isLocked: false },
      { id: "5", title: "Data Types Overview", type: "video", duration: "22:00", isCompleted: false, isLocked: false },
      { id: "6", title: "Practice Exercise 1", type: "quiz", duration: "15 min", isCompleted: false, isLocked: false },
    ],
  },
  {
    id: "3",
    title: "Module 3: Control Flow",
    description: "Conditionals and loops",
    lessons: [
      { id: "7", title: "If Statements", type: "video", duration: "25:00", isCompleted: false, isLocked: true },
      { id: "8", title: "Loops - For and While", type: "video", duration: "30:00", isCompleted: false, isLocked: true },
      { id: "9", title: "Assignment 1", type: "assignment", duration: "2 hours", isCompleted: false, isLocked: true },
    ],
  },
];

export default function CourseDetailPage() {
  const params = useParams();
  const [expandedModules, setExpandedModules] = useState<string[]>(["1"]);

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const getLessonIcon = (type: Lesson["type"]) => {
    switch (type) {
      case "video":
        return <Play className="h-4 w-4" />;
      case "text":
        return <FileText className="h-4 w-4" />;
      case "quiz":
        return <CheckCircle className="h-4 w-4" />;
      case "assignment":
        return <FileText className="h-4 w-4" />;
    }
  };

  const progress = Math.round(
    (sampleModules.flatMap((m) => m.lessons).filter((l) => l.isCompleted).length /
      sampleModules.flatMap((m) => m.lessons).length) *
      100
  );

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        {/* Course Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">Introduction to Programming</h2>
            <p className="text-muted-foreground">Dr. John Smith • Computer Science 101</p>
          </div>
          <Button>Continue Learning</Button>
        </div>

        {/* Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Your Progress</CardTitle>
            <CardDescription>Track your learning journey</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{progress}% Complete</span>
                <span>
                  {sampleModules.flatMap((m) => m.lessons).filter((l) => l.isCompleted).length} of{" "}
                  {sampleModules.flatMap((m) => m.lessons).length} lessons
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course Content */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Course Content</h3>
          {sampleModules.map((module) => (
            <Card key={module.id}>
              <CardHeader
                className="cursor-pointer"
                onClick={() => toggleModule(module.id)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{module.title}</CardTitle>
                    <CardDescription>{module.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {module.lessons.filter((l) => l.isCompleted).length}/{module.lessons.length}
                    </span>
                    {expandedModules.includes(module.id) ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                </div>
              </CardHeader>
              {expandedModules.includes(module.id) && (
                <CardContent>
                  <div className="space-y-2">
                    {module.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className={`flex items-center justify-between p-3 rounded-md ${
                          lesson.isLocked ? "bg-muted/50" : "hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {lesson.isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : lesson.isLocked ? (
                            <Lock className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground" />
                          )}
                          <div className="flex items-center gap-2">
                            {getLessonIcon(lesson.type)}
                            <span className={lesson.isLocked ? "text-muted-foreground" : ""}>
                              {lesson.title}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-muted-foreground">{lesson.duration}</span>
                          {!lesson.isLocked && (
                            <Button size="sm" variant="ghost">
                              {lesson.type === "video" ? "Watch" : "Start"}
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
