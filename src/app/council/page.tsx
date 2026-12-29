import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Council from "./council";
import "./council.css";
import "./salon.css";
export const metadata: Metadata = {
  title: "The Council of Philosophers · Sapienza Systems",
  openGraph: {
    title: "The Council of Philosophers",
    description: "Ask a thinker or bring a panel together to debate your question.",
    images: [
      {
        url: "https://www.sapienzasystems.com/council/portico.webp",
        width: 1983,
        height: 793,
        alt: "Socrates and Simone de Beauvoir at a candlelit table.",
      },
    ],
  },
  description:
    "Bring a question to philosophers, mathematicians and engineers. Compare arguments, challenge assumptions and leave with a defensible next step.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ episode?: string; question?: string }>;
}) {
  const { episode, question } = await searchParams;
  if (typeof episode === "string" && episode)
    redirect("/council/index.html?episode=" + encodeURIComponent(episode));
  return <Council draft={typeof question === "string" ? question.slice(0, 3000) : ""} />;
}
