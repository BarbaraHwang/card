import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "뻥 고스톱 점수판",
    short_name: "뻥 고스톱",
    description: "6판 1게임 · 판별 점수 합산",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f9fafb",
    theme_color: "#f9fafb",
    scope: "/",
    lang: "ko",
    categories: ["games", "utilities"],
  };
}
