import { LegalPage } from "@/components/legal";

export const metadata = { title: "Privacy Policy — My Portfolio of People" };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        ["What we store about you", "Your name and email address, which we receive from Google when you sign in."],
        ["What we store about your contacts", "The names, contact details, notes, interactions and photos that you choose to add. Only you can see them."],
        ["Voice notes", "Your audio is used only to create a transcript and is then discarded. We never store audio. Only the information you review and approve is saved."],
        ["AI processing", "Voice notes and text are processed with the OpenAI API to transcribe them, organize them into profile fields, draft emails and generate briefings."],
        ["Who can see your data", "Only you. Our team can see aggregate usage numbers, but cannot see your contacts or your notes."],
        ["We do not sell data", "We never sell or share your data with advertisers."],
        ["Cookies", "We use a single essential cookie to keep you signed in. We do not use tracking cookies."],
        ["Deleting your account", "You can delete your account from Settings at any time. Your contacts, interactions and photos are permanently removed and any subscription is cancelled."],
        ["Age", "My Portfolio of People is for people aged 18 and over."],
      ]}
    />
  );
}
