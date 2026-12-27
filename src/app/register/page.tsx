import type { Metadata } from "next";
import { RegistrationForm } from "@/components/RegistrationForm";

export const metadata: Metadata = {
  title: "Create an account | Akota Development Group",
  description: "Join Akota Development Group and start your membership journey.",
};

export default function RegisterPage() {
  return <RegistrationForm />;
}
