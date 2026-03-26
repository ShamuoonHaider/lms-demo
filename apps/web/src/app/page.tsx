import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default function Home() {
  const cookieStore = cookies();
  const authCookie = cookieStore.get("auth-storage");

  if (authCookie) {
    try {
      const authData = JSON.parse(decodeURIComponent(authCookie.value));
      const role = authData?.state?.user?.role;
      
      if (role === "instructor") {
        redirect("/dashboard/instructor");
      } else if (role === "admin") {
        redirect("/dashboard/admin");
      } else {
        redirect("/dashboard/student");
      }
    } catch {
      // Invalid cookie, redirect to login
    }
  }

  redirect("/auth/login");
}
