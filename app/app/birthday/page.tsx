import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Cumpleaños",
  description: "Un pastel de cumpleaños para girar.",
};

export default function Page() {
  redirect("/");
}
