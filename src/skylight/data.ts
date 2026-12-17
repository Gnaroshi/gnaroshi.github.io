import { academicCopy } from "../data/locales/academicProfile";
import { profileFacts } from "../data/facts/profile";
import { projectFacts } from "../data/facts/projects";
import { getProjectStory } from "../data/projectStories";
import { getApprovedProjectShowcase } from "../data/approvedProjectShowcases";

export * from "./routes";
export function portfolio(ko: boolean) {
  const locale = ko ? "ko" : "en";
  const copy = academicCopy[locale];
  const site = ko ? "/ko/" : "/";
  const choices = [
    "paperflow",
    "gnaroshi-studio",
    "arxiv-discovery",
    "runshelf",
    "tr-gpu-monitor",
    "codex-unlock-stale",
    "contentdeck",
  ];
  const apps = choices.map((id) => {
    const facts = projectFacts.find((item) => item.id === id);
    if (!facts || facts.kind !== "application") throw Error("Missing public project: " + id);
    const story = getProjectStory(locale, facts.id);
    const screens = facts.scenario.mediaIds.map((key) => {
      const image = getApprovedProjectShowcase(key);
      if (!image?.privacyReviewed || image.approval !== "owner-approved" || image.applicationId !== id)
        throw Error("Unapproved capture: " + key);
      return {
        src: "/media/approved/" + key + "-960.webp",
        alt: image.alt[locale],
        title: story.scenario.steps.find((s) => s.id === image.stepId)!.title,
      };
    });
    const primary =
      screens[facts.scenario.mediaIds.findIndex((id) => id === facts.primaryShowcaseId)] ?? screens[0]!;
    return {
      id,
      title: story.title,
      summary: story.cardSummary,
      href: site + "projects/" + facts.slug + "/",
      icon: "/media/identity/apps/" + id + "-128.png",
      primary,
      screens,
    };
  });
  return {
    ko,
    site,
    copy,
    apps,
    github: profileFacts.links.github,
    brand: profileFacts.publicAlias,
    name: profileFacts.englishName,
    demo: ko ? "데모 데이터" : "Demo data",
    detail: ko ? "프로젝트 보기" : "View project",
  };
}
export type Portfolio = ReturnType<typeof portfolio>;
