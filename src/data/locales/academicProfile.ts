import type { Locale } from "../../i18n/types";
import { profileFacts } from "../facts/profile";

const en = {
  name: profileFacts.englishName,
  role: "Integrated M.S./Ph.D. student",
  institution: "Ajou University",
  lab: "MMAI Lab",
  advisor: "Advisor: Prof. Jongbin Ryu",
  now: "present",
  home: "I study how robots learn to handle objects. I also build the tools I use to read papers and compare experiments.",
  introduction: "I work on vision-language-action models for robot arms. If I speed up inference, does the gripper still reach the same spot and close at the right moment?",
  about: "About me",
  publications: "Selected publications",
  publicationStatus: { flowvla: "Accepted", "battery-rul": "Published online" },
  paper: "Paper",
  project: "Project page",
  education: "Education & research",
  graduate: "Integrated M.S./Ph.D. in Artificial Intelligence",
  undergraduate: "B.S. in Software",
  experience: "I test policies in simulation and run training and inference across multiple GPUs. I’ve also worked with a UR5e arm and calibrated its cameras.",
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
  home: "로봇이 물건 다루는 법을 어떻게 배우는지 연구합니다. 논문을 읽고 실험을 비교할 때 쓸 도구도 직접 만듭니다.",
  introduction: "로봇 팔을 제어하는 시각·언어·행동(VLA) 모델을 연구합니다. 추론 시간을 줄여도 로봇이 같은 위치에서 제때 물건을 잡을 수 있을까요?",
  about: "소개와 논문",
  publications: "주요 논문",
  publicationStatus: { flowvla: "채택", "battery-rul": "온라인 게재" },
  paper: "논문",
  project: "프로젝트 페이지",
  education: "학력 및 연구 경험",
  graduate: "인공지능 석박사통합과정",
  undergraduate: "소프트웨어학 학사",
  experience: "시뮬레이션에서 로봇의 동작을 평가하고 여러 GPU로 모델을 학습하고 추론합니다. UR5e 로봇 팔을 이용한 실험과 카메라 보정에도 참여했습니다.",
  honors: "수상",
  award: "연구 부문 및 IT 집중교육 부문 최우수상",
  awardEvent: "아주대학교 2학기 SOFTCON",
  profileContents: "이 페이지의 목차"
};

export const academicCopy: Record<Locale, AcademicCopy> = { en, ko };
