export const root = "/";
export const sections = ["About", "Research", "Projects", "Blog"] as const;
export const objects = [
  "badge",
  "papers",
  "cap",
  "award",
  "camera",
  "chip",
  "books",
  "terminal",
  "typewriter",
] as const;

export function sectionUrl(index: number, ko: boolean) {
  return (ko ? "/ko/" : "/") + sections[index].toLowerCase() + "/";
}
