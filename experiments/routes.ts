export const root = "/homepage_test/";
export const editions = ["Pick & Place", "Dusk OS", "Offset", "Afterimage", "Keyset", "Skylight"];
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
  return editionUrl(6, ko) + (index ? sections[index].toLowerCase() + "/" : "");
}

export function editionUrl(number: number, ko: boolean) {
  return root + (ko ? "ko/" : "") + (number ? number + "/" : "");
}
