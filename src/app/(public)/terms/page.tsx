import { LegalPage } from "@/components/legal";

export const metadata = { title: "Terms of Service — My Portfolio of People" };

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      sections={[
        ["Using the service", "You must be at least 18 years old and sign in with a Google account that belongs to you."],
        ["Your notes about other people", "You are responsible for the information you save about other people. Do not store sensitive information such as health details or personal finances."],
        ["Plans and payments", "The Free plan costs nothing. Premium costs $4.99 per month or $39 per year, billed through Stripe. There is no free trial."],
        ["Cancelling", "You can cancel Premium at any time from Settings. You keep Premium until the end of the period you paid for, then return to Free without losing your contacts."],
        ["AI features", "AI can misunderstand names and details. Nothing is saved until you review and approve it, and you are responsible for checking it."],
        ["Fair use", "Voice notes are limited to 4 minutes each and 100 per month on Premium."],
        ["Deleting your account", "You can delete your account at any time. This permanently removes your data."],
      ]}
    />
  );
}
