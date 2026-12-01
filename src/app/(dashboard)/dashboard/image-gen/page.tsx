import { redirect } from "next/navigation";

export default function ImageGeneratorRedirect() {
  redirect("/dashboard/chat");
}
