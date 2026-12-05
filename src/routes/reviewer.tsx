import { createFileRoute } from "@tanstack/react-router";
import { Placeholder } from "@/components/shell/Placeholder";

export const Route = createFileRoute("/reviewer")({
  head: () => ({
    meta: [
      { title: "Reviewer dashboard — CivicSphere NG" },
      { name: "description", content: "Review queue for trained CivicSphere NG reviewers." },
      { property: "og:title", content: "Reviewer dashboard — CivicSphere NG" },
      { property: "og:description", content: "Review queue for trained CivicSphere NG reviewers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <Placeholder title="reviewerTitle" intro="reviewerIntro" />,
});
