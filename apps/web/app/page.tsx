import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function Home() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("auth-storage");

  if (authCookie) {
    try {
      const authData = JSON.parse(decodeURIComponent(authCookie.value));
      const role = authData?.state?.user?.role;

      if (role === "instructor") {
        redirect("/instructor");
      } else if (role === "admin") {
        redirect("/admin");
      } else {
        redirect("/student");
      }
    } catch {
      // Invalid cookie, redirect to login
    }
  }

  redirect("/login");
}
