import PolicyLayout from "./PolicyLayout";
import { termsConditionsSections } from "@/data/policies";

export default function TermsConditions() {
  return (
    <PolicyLayout
      type="terms"
      title="Terms & Conditions"
      subtitle="Understand the terms applicable to your shopping experience at Ruby Watch."
      sections={termsConditionsSections}
    />
  );
}