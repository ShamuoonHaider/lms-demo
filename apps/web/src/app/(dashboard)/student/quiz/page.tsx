"use client";

import { useState, useEffect } from "react";
import { Clock, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface Question {
  id: string;
  text: string;
  type: "multiple-choice" | "true-false" | "short-answer";
  options?: string[];
  correctAnswer?: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  timeLimit: number; // in minutes
  attempts: number;
  questions: Question[];
}

const sampleQuiz: Quiz = {
  id: "1",
  title: "Programming Fundamentals Quiz",
  description: "Test your knowledge of basic programming concepts",
  timeLimit: 30,
  attempts: 2,
  questions: [
    {
      id: "1",
      text: "What is a variable in programming?",
      type: "multiple-choice",
      options: [
        "A fixed value that cannot change",
        "A container for storing data values",
        "A type of loop",
        "A function parameter",
      ],
      correctAnswer: "1",
    },
    {
      id: "2",
      text: "Which of the following is NOT a primitive data type?",
      type: "multiple-choice",
      options: ["Number", "String", "Boolean", "Array"],
      correctAnswer: "3",
    },
    {
      id: "3",
      text: "A for loop is used when you know the number of iterations in advance.",
      type: "true-false",
      options: ["True", "False"],
      correctAnswer: "0",
    },
    {
      id: "4",
      text: "What does HTML stand for?",
      type: "multiple-choice",
      options: [
        "Hyper Text Markup Language",
        "High Tech Modern Language",
        "Hyperlink Text Management Language",
        "Home Tool Markup Language",
      ],
      correctAnswer: "0",
    },
    {
      id: "5",
      text: "Explain the difference between == and === in JavaScript.",
      type: "short-answer",
    },
  ],
};

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(sampleQuiz.timeLimit * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    // Calculate score (simplified - in real app, this would be done on server)
    let correctCount = 0;
    sampleQuiz.questions.forEach((q) => {
      if (q.correctAnswer && answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });
    setScore(Math.round((correctCount / sampleQuiz.questions.length) * 100));
    setIsSubmitted(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = ((currentQuestion + 1) / sampleQuiz.questions.length) * 100;

  if (isSubmitted) {
    return (
      <DashboardLayout role="student">
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader className="text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-600" />
              <CardTitle className="text-2xl">Quiz Submitted!</CardTitle>
              <CardDescription>Your answers have been recorded</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">{score}%</div>
              <p className="text-muted-foreground">
                You scored {Math.round((score! / 100) * sampleQuiz.questions.length)} out of{" "}
                {sampleQuiz.questions.length}
              </p>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={() => window.location.reload()}>
                Back to Course
              </Button>
            </CardFooter>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="student">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Timer and Progress */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className={`h-5 w-5 ${timeRemaining < 300 ? "text-red-600" : ""}`} />
            <span className={`font-mono text-lg ${timeRemaining < 300 ? "text-red-600" : ""}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {sampleQuiz.questions.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>

        {/* Question Card */}
        <Card>
          <CardHeader>
            <CardTitle>{sampleQuiz.questions[currentQuestion].text}</CardTitle>
            <CardDescription>
              {sampleQuiz.questions[currentQuestion].type === "multiple-choice"
                ? "Select the correct answer"
                : sampleQuiz.questions[currentQuestion].type === "true-false"
                ? "Select True or False"
                : "Type your answer below"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sampleQuiz.questions[currentQuestion].type !== "short-answer" &&
              sampleQuiz.questions[currentQuestion].options?.map((option, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-md border cursor-pointer transition-colors ${
                    answers[sampleQuiz.questions[currentQuestion].id] === String(index)
                      ? "border-primary bg-primary/10"
                      : "hover:bg-muted"
                  }`}
                  onClick={() => handleAnswer(sampleQuiz.questions[currentQuestion].id, String(index))}
                >
                  {option}
                </div>
              ))}

            {sampleQuiz.questions[currentQuestion].type === "short-answer" && (
              <textarea
                className="w-full min-h-[150px] p-3 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Type your answer here..."
                value={answers[sampleQuiz.questions[currentQuestion].id] || ""}
                onChange={(e) =>
                  handleAnswer(sampleQuiz.questions[currentQuestion].id, e.target.value)
                }
              />
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentQuestion === sampleQuiz.questions.length - 1 ? (
              <Button onClick={handleSubmit} disabled={Object.keys(answers).length < sampleQuiz.questions.length}>
                Submit Quiz
              </Button>
            ) : (
              <Button onClick={() => setCurrentQuestion((prev) => Math.min(sampleQuiz.questions.length - 1, prev + 1))}>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* Question Navigator */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Question Navigator</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {sampleQuiz.questions.map((q, index) => (
                <button
                  key={q.id}
                  className={`h-10 w-10 rounded-md flex items-center justify-center text-sm font-medium transition-colors ${
                    index === currentQuestion
                      ? "bg-primary text-primary-foreground"
                      : answers[q.id]
                      ? "bg-primary/20 text-primary"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                  onClick={() => setCurrentQuestion(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <div className="flex items-center gap-2 p-4 bg-yellow-50 text-yellow-800 rounded-md">
          <AlertTriangle className="h-5 w-5" />
          <p className="text-sm">
            Do not refresh or close this page. Your progress will be lost.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
