import PolicyLayout from "./PolicyLayout";
import { shippingPolicySections } from "@/data/policies";

export default function ShippingPolicy() {
  return (
    <PolicyLayout
      type="shipping"
      title="Shipping Policy"
      subtitle="Everything you need to know about shipping charges, delivery options and order tracking."
      sections={shippingPolicySections}
    />
  );
}