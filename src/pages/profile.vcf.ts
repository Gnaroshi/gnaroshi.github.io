import { academicCopy } from "../data/locales/academicProfile";
import { profileFacts } from "../data/facts/profile";

export function GET({ url }: { url: URL }) {
  const site = url.pathname.startsWith("/ko/") ? "/ko/" : "/";
  const copy = academicCopy[site === "/" ? "en" : "ko"];
  const card = [
    "BEGIN:VCARD",
    "VERSION:4.0",
    "FN:" + profileFacts.englishName,
    "ORG:" + copy.institution + ";" + copy.lab,
    "URL:" + profileFacts.domain + site + "about/",
    "URL:" + profileFacts.links.github,
    "END:VCARD",
    "",
  ];
  return new Response(card.join("\r\n"), { headers: { "Content-Type": "text/vcard; charset=utf-8" } });
}
