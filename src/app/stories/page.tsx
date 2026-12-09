import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { StoriesView } from "./stories-view";

export const metadata = { title: "My stories" };

export default function StoriesPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <StoriesView />
      </FreshOnNavigate>
    </Suspense>
  );
}
