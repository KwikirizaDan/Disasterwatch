import { redirect } from "next/navigation";

/** Reporters share the portal overview; this older address still works. */
export default function ReporterPage() {
  redirect("/dashboard");
}
