"use client";

import dynamic from "next/dynamic";

const ArsadAI = dynamic(() => import("@/components/ArsadAI"), {
  ssr: false,
});

export default function ArsadAILoader() {
  return <ArsadAI />;
}
