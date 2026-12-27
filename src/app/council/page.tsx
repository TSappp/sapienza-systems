import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Council from "./council";
import "./council.css";
export const metadata: Metadata = {
  title: "The Council of Philosophers · Sapienza Systems",
  description:
    "Bring a question to philosophers, mathematicians and engineers. Compare arguments, challenge assumptions and leave with a defensible next step.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ episode?: string }>;
}) {
  const { episode } = await searchParams;
  if (typeof episode === "string" && episode)
    redirect("/council/index.html?episode=" + encodeURIComponent(episode));
  return <Council />;
}
