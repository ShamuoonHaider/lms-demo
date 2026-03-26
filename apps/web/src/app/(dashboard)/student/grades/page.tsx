"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, TrendingUp, AlertCircle } from "lucide-react";

interface Grade {
  courseCode: string;
  courseName: string;
  grade: string;
  percentage: number;
  credits: number;
  status: "pass" | "fail" | "incomplete";
}

const sampleGrades: Grade[] = [
  {
    courseCode: "CS101",
    courseName: "Introduction to Programming",
    grade: "A",
    percentage: 92,
    credits: 4,
    status: "pass",
  },
  {
    courseCode: "CS201",
    courseName: "Data Structures",
    grade: "A-",
    percentage: 88,
    credits: 4,
    status: "pass",
  },
  {
    courseCode: "CS301",
    courseName: "Web Development",
    grade: "B+",
    percentage: 85,
    credits: 3,
    status: "pass",
  },
  {
    courseCode: "MATH201",
    courseName: "Linear Algebra",
    grade: "B",
    percentage: 82,
    credits: 3,
    status: "pass",
  },
  {
    courseCode: "CS401",
    courseName: "Database Systems",
    grade: "IP",
    percentage: 0,
    credits: 4,
    status: "incomplete",
  },
];

export default function GradesPage() {
  const gpa = sampleGrades
    .filter((g) => g.status === "pass")
    .reduce((acc, g) => {
      const gradePoints: Record<string, number> = {
        "A": 4.0,
        "A-": 3.7,
        "B+": 3.3,
        "B": 3.0,
        "B-": 2.7,
        "C+": 2.3,
        "C": 2.0,
      };
      return acc + (gradePoints[g.grade] || 0) * g.credits;
    }, 0) / sampleGrades.filter((g) => g.status === "pass").reduce((acc, g) => acc + g.credits, 0);

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">My Grades</h2>
          <p className="text-muted-foreground">View your academic performance</p>
        </div>

        {/* GPA Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current GPA</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{gpa.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">On a 4.0 scale</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {sampleGrades.filter((g) => g.status === "pass").reduce((acc, g) => acc + g.credits, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Credits earned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Incomplete</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {sampleGrades.filter((g) => g.status === "incomplete").length}
              </div>
              <p className="text-xs text-muted-foreground">Courses in progress</p>
            </CardContent>
          </Card>
        </div>

        {/* Grades Table */}
        <Card>
          <CardHeader>
            <CardTitle>Course Grades</CardTitle>
            <CardDescription>All your courses and grades</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Course</th>
                    <th className="text-left py-3 px-4 font-medium">Code</th>
                    <th className="text-center py-3 px-4 font-medium">Credits</th>
                    <th className="text-center py-3 px-4 font-medium">Grade</th>
                    <th className="text-center py-3 px-4 font-medium">Percentage</th>
                    <th className="text-center py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sampleGrades.map((grade) => (
                    <tr key={grade.courseCode} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">{grade.courseName}</td>
                      <td className="py-3 px-4 font-mono text-sm">{grade.courseCode}</td>
                      <td className="py-3 px-4 text-center">{grade.credits}</td>
                      <td className="py-3 px-4 text-center font-semibold">{grade.grade}</td>
                      <td className="py-3 px-4 text-center">
                        {grade.status === "incomplete" ? "-" : `${grade.percentage}%`}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            grade.status === "pass"
                              ? "bg-green-100 text-green-800"
                              : grade.status === "fail"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {grade.status === "pass"
                            ? "Pass"
                            : grade.status === "fail"
                            ? "Fail"
                            : "In Progress"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
