import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { ReviewView } from "./review-view";

export const metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <ReviewView />
      </FreshOnNavigate>
    </Suspense>
  );
}
