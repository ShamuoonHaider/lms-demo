"use client";

import { useState } from "react";
import { Search, Filter, BookOpen, Star, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  students: number;
  rating: number;
  category: string;
  image?: string;
}

const sampleCourses: Course[] = [
  {
    id: "1",
    title: "Introduction to Programming",
    description: "Learn the fundamentals of programming with Python. Perfect for beginners.",
    instructor: "Dr. John Smith",
    students: 245,
    rating: 4.8,
    category: "Computer Science",
  },
  {
    id: "2",
    title: "Data Structures and Algorithms",
    description: "Master essential data structures and algorithms for software development.",
    instructor: "Prof. Sarah Johnson",
    students: 189,
    rating: 4.9,
    category: "Computer Science",
  },
  {
    id: "3",
    title: "Web Development Fundamentals",
    description: "Build modern web applications using HTML, CSS, JavaScript, and React.",
    instructor: "Dr. Mike Chen",
    students: 312,
    rating: 4.7,
    category: "Web Development",
  },
  {
    id: "4",
    title: "Database Systems",
    description: "Learn SQL, database design, and management with PostgreSQL.",
    instructor: "Prof. Emily Davis",
    students: 156,
    rating: 4.6,
    category: "Database",
  },
  {
    id: "5",
    title: "Machine Learning Basics",
    description: "Introduction to machine learning concepts and practical applications.",
    instructor: "Dr. Alex Turner",
    students: 278,
    rating: 4.9,
    category: "AI/ML",
  },
  {
    id: "6",
    title: "Cloud Computing Essentials",
    description: "Understand cloud architecture and services with AWS and Azure.",
    instructor: "Prof. Lisa Wang",
    students: 134,
    rating: 4.5,
    category: "Cloud",
  },
];

export default function CoursesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Computer Science", "Web Development", "Database", "AI/ML", "Cloud"];

  const filteredCourses = sampleCourses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Course Catalog</h2>
          <p className="text-muted-foreground">Browse and enroll in courses</p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="h-4 w-4" />
                  {course.category}
                </div>
                <CardTitle className="text-xl">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    {course.students} students
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    {course.rating}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">By {course.instructor}</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full">View Course</Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No courses found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
