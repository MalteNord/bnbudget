import { Suspense } from "react";
import ClientHome from "@/components/ClientHome";
import TransitionWrapper from "@/components/TransitionWrapper";

export default function Home() {
  return (
    <TransitionWrapper>
    <Suspense fallback={<div>Loading...</div>}>
      <ClientHome />
    </Suspense>
    </TransitionWrapper>
  );
}
