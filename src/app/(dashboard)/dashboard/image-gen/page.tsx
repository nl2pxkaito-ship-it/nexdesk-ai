import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import ImageGenerator from "./image-generator";

export default async function ImageGeneratorPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=%2Fdashboard%2Fimage-gen");
  if (!user.isAdmin) redirect("/dashboard");

  return <ImageGenerator />;
}
