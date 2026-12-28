import PolicyLayout from "./PolicyLayout";
import { returnPolicySections } from "@/data/policies";

export default function ReturnPolicy() {
  return (
    <PolicyLayout
      type="return"
      title="Return & Refund Policy"
      subtitle="Understand product return eligibility, cancellations, replacements and refund procedures."
      sections={returnPolicySections}
    />
  );
}