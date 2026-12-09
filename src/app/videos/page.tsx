import { Suspense } from "react";
import { FreshOnNavigate, Spinner } from "@/components/ui";
import { VideosView } from "./videos-view";

export const metadata = { title: "Your videos" };

export default function VideosPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <FreshOnNavigate>
        <VideosView />
      </FreshOnNavigate>
    </Suspense>
  );
}
