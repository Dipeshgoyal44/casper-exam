import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { MockView } from "./mock-view";

export const metadata = { title: "Full mock" };

export default function MockPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <MockView />
      </FreshOnNavigate>
    </Suspense>
  );
}
