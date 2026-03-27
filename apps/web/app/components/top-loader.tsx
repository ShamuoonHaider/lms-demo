"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function TopLoader() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    setProgress(0);
    
    // Simulate progress
    const timer = setTimeout(() => setProgress(70), 100);
    const complete = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setShow(false), 300);
    }, 400);

    return () => {
      clearTimeout(timer);
      clearTimeout(complete);
    };
  }, [pathname]);

  if (!show) return null;

  return (
    <div className="fixed top-0 left-0 w-full z-[99999] h-0.5 bg-transparent">
      <div 
        className="h-full bg-primary transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
