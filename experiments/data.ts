import { academicCopy } from "../src/data/locales/academicProfile";
import { profileFacts } from "../src/data/facts/profile";
import { projectFacts } from "../src/data/facts/projects";
import { getProjectStory } from "../src/data/projectStories";
import { getApprovedProjectShowcase } from "../src/data/approvedProjectShowcases";

export const root = "/homepage_test/";
export const mark = "/media/identity/gnaroshi-print.webp";
export const editions = ["Pick & Place", "Dusk OS", "Offset", "Afterimage", "Keyset"];
export function editionUrl(number: number, ko: boolean) {
  return root + (ko ? "ko/" : "") + (number ? number + "/" : "");
}
export function portfolio(ko: boolean) {
  const locale = ko ? "ko" : "en";
  const copy = academicCopy[locale];
  const site = ko ? "/ko/" : "/";
  const choices = [
    "arxiv-discovery",
    "paperflow",
    "gnaroshi-studio",
    "runshelf",
    "tr-gpu-monitor",
    "codex-unlock-stale",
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
    nav: ["Research", "Projects", "Blog", "About"].map((label) => ({
      label,
      href: site + label.toLowerCase() + "/",
    })),
  };
}
export type Portfolio = ReturnType<typeof portfolio>;
