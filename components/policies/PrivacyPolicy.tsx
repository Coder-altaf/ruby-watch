import PolicyLayout from "./PolicyLayout";
import { privacyPolicySections } from "@/data/policies";

export default function PrivacyPolicy() {
  return (
    <PolicyLayout
      type="privacy"
      title="Privacy Policy"
      subtitle="Understand how Ruby Watch collects, uses and handles your personal information."
      sections={privacyPolicySections}
    />
  );
}