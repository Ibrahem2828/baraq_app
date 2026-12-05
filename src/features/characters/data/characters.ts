import type { CharacterKey } from "../../../config/constants";
import type { AppStackParamList } from "../../../navigation/types";
import { assets } from "../../../assets/assets";
import { isCharacterAvailable } from "../../../config/featureFlags";

export type CharacterRouteName =
  | "CharactersHub"
  | "Khota"
  | "Fahes"
  | "Rasheed"
  | "Kholasa"
  | "Sada";

export type CharacterDefinition = {
  key: CharacterKey;
  route: CharacterRouteName;
  name: string;
  role: string;
  shortDescription: string;
  image: ReturnType<typeof getCharacterImage>;
  thumbnail: ReturnType<typeof getCharacterThumbnail>;
};

const getCharacterImage = (key: CharacterKey) => assets.characters[key].full;
const getCharacterThumbnail = (key: CharacterKey) => assets.characters[key].thumbnail;

export const characterDefinitions: CharacterDefinition[] = [
  {
    key: "khota",
    route: "Khota",
    name: "خُطى",
    role: "تنظيم اليوم والخطط",
    shortDescription: "ترتّب مهامك اليومية والأسبوعية وتربطك بخططك الدراسية.",
    image: getCharacterImage("khota"),
    thumbnail: getCharacterThumbnail("khota"),
  },
  {
    key: "fahes",
    route: "Fahes",
    name: "فاحص",
    role: "الاختبارات والمراجعة",
    shortDescription: "يساعدك على إنشاء الاختبارات ومراجعة نتائجك بعد كل محاولة.",
    image: getCharacterImage("fahes"),
    thumbnail: getCharacterThumbnail("fahes"),
  },
  {
    key: "kholasa",
    route: "Kholasa",
    name: "خلاصة",
    role: "التلخيص والمراجعة السريعة",
    shortDescription: "تُتاح للمصادر والمجموعات التي يحددها الخادم.",
    image: getCharacterImage("kholasa"),
    thumbnail: getCharacterThumbnail("kholasa"),
  },
  {
    key: "rasheed",
    route: "Rasheed",
    name: "رشيد",
    role: "الإرشاد والتوصيات",
    shortDescription: "يوجهك لإكمال الملف الدراسي واختيار المواد وتحسين استخدام التطبيق.",
    image: getCharacterImage("rasheed"),
    thumbnail: getCharacterThumbnail("rasheed"),
  },
  {
    key: "sada",
    route: "Sada",
    name: "صدى",
    role: "الصوت والمحادثة",
    shortDescription: "تُتاح للمصادر الصوتية المدعومة بحسب الخادم.",
    image: getCharacterImage("sada"),
    thumbnail: getCharacterThumbnail("sada"),
  },
];

/** Student-facing roster for this release. Full definitions stay for future releases. */
export const availableCharacterDefinitions = characterDefinitions.filter((character) =>
  isCharacterAvailable(character.key),
);

export const characterRouteByAppRoute: Partial<Record<keyof AppStackParamList, CharacterKey>> = {
  Khota: "khota",
  TodayTasks: "khota",
  WeekPlan: "khota",
  StudyPlans: "khota",
  StudyPlanCreate: "khota",
  StudyPlanDetails: "khota",
  StudyTaskDetails: "khota",
  Fahes: "fahes",
  QuizList: "fahes",
  QuizCreate: "fahes",
  QuizDetails: "fahes",
  QuizSolve: "fahes",
  QuizResult: "fahes",
  Rasheed: "rasheed",
  Profile: "rasheed",
  EditProfile: "rasheed",
  ProfileSetup: "rasheed",
  SubjectsSelection: "rasheed",
  Settings: "rasheed",
  Kholasa: "kholasa",
  Sada: "sada",
};

export const getCharacterDefinition = (key: CharacterKey) =>
  characterDefinitions.find((character) => character.key === key);
