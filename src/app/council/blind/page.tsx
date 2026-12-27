import type { Metadata } from "next";
import Ballot from "./ballot";
import "../council.css";
import "./blind.css";
export const metadata: Metadata = {
  title: "The blind reading · Council of Philosophers",
  description:
    "Read two anonymous answers, make your choice and compare it with a separate review.",
};
export default function BlindPage() {
  return <Ballot />;
}
