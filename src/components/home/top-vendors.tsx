import { Suspense } from "react";
import { SuggestedVendors } from "../vendors/suggested-vendors";

/** Premium vendors on the homepage; the section is skipped until there are some. */
export function TopVendors() {
  return (
    <Suspense fallback={null}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const list = await SuggestedVendors({ plans: ["premium"], limit: 6, heading: "Vendors we recommend", dark: true });
  if (!list) return null;
  return (
    <div className="bg-plum-900 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">{list}</div>
    </div>
  );
}
