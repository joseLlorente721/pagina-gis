import type { Metadata } from "next";
import Gift from "../../components/Gift";

export const metadata: Metadata = {
  title: "Navidad",
  description: "Un árbol de Navidad para girar.",
};

export default function Page() {
  return <Gift />;
}
