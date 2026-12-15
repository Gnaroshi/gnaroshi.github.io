import type { Locale } from "../../i18n/types";
import { profileFacts } from "../facts/profile";

const en = {
  name: profileFacts.englishName,
  role: "Integrated M.S./Ph.D. student",
  institution: "Ajou University",
  lab: "MMAI Lab",
  advisor: "Advisor: Prof. Jongbin Ryu",
  now: "present",
  home: "I study robot manipulation at Ajou University and build tools for my lab work.",
  introduction: "I study how faster inference affects when and where a robot arm grasps an object.",
  about: "About me",
  publications: "Selected publications",
  publicationStatus: { flowvla: "Accepted", "battery-rul": "Published online" },
  paper: "Paper",
  project: "Project page",
  education: "Education & research",
  graduate: "Integrated M.S./Ph.D. in Artificial Intelligence",
  undergraduate: "B.S. in Software",
  experience: "I test robot policies in simulation and have worked with a UR5e arm and its cameras.",
  honors: "Honors",
  award: "First prize in the Research and Intensive IT Education tracks",
  awardEvent: "Fall Ajou SOFTCON",
  profileContents: "On this page"
};

type AcademicCopy = Omit<typeof en, "name"> & { name: string };

const ko: AcademicCopy = {
  name: profileFacts.koreanName,
  role: "인공지능 석박사통합과정",
  institution: "아주대학교",
  lab: "MMAI 연구실",
  advisor: "지도교수: 류종빈 교수",
  now: "현재",
  home: "아주대학교에서 로봇이 물체를 다루는 법을 연구하고, 실험에 필요한 도구를 만듭니다.",
  introduction: "로봇 팔을 제어하는 모델의 추론 속도를 높이면 물체를 잡는 위치와 타이밍이 어떻게 달라지는지 연구합니다.",
  about: "소개와 논문",
  publications: "주요 논문",
  publicationStatus: { flowvla: "채택", "battery-rul": "온라인 게재" },
  paper: "논문",
  project: "프로젝트 페이지",
  education: "학력 및 연구 경험",
  graduate: "인공지능 석박사통합과정",
  undergraduate: "소프트웨어학 학사",
  experience: "시뮬레이션에서 로봇의 동작을 평가합니다. UR5e 로봇 팔 실험과 카메라 보정에도 참여했습니다.",
  honors: "수상",
  award: "연구 부문 및 IT 집중교육 부문 최우수상",
  awardEvent: "아주대학교 2학기 SOFTCON",
  profileContents: "이 페이지의 목차"
};

export const academicCopy: Record<Locale, AcademicCopy> = { en, ko };
