import type { Metadata } from "next";
import AdminGate from "../../components/AdminGate";

export const metadata: Metadata = {
  title: "Admin",
};

export default function Page() {
  return <AdminGate />;
}
