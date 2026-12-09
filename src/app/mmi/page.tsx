import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { MmiView } from "./mmi-view";

export const metadata = { title: "MMI stations" };

export default function MmiPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <MmiView />
      </FreshOnNavigate>
    </Suspense>
  );
}
