import type { CharacterKey } from "../../../config/constants";
import type { AppStackParamList } from "../../../navigation/types";
import { assets } from "../../../assets/assets";
import { colors } from "../../../theme";

export type CharacterAvailability = "available" | "partial" | "soon";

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
  availability: CharacterAvailability;
  accentColor: string;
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
    availability: "available",
    accentColor: colors.characters.khota,
    image: getCharacterImage("khota"),
    thumbnail: getCharacterThumbnail("khota"),
  },
  {
    key: "fahes",
    route: "Fahes",
    name: "فاحص",
    role: "الاختبارات والمراجعة",
    shortDescription: "يساعدك على إنشاء الاختبارات ومراجعة نتائجك بعد كل محاولة.",
    availability: "available",
    accentColor: colors.characters.fahes,
    image: getCharacterImage("fahes"),
    thumbnail: getCharacterThumbnail("fahes"),
  },
  {
    key: "kholasa",
    route: "Kholasa",
    name: "خلاصة",
    role: "التلخيص والمراجعة السريعة",
    shortDescription: "واجهة تعريفية فقط في هذه المرحلة، بدون أي منطق API جديد.",
    availability: "soon",
    accentColor: colors.characters.kholasa,
    image: getCharacterImage("kholasa"),
    thumbnail: getCharacterThumbnail("kholasa"),
  },
  {
    key: "rasheed",
    route: "Rasheed",
    name: "رشيد",
    role: "الإرشاد وتحسين التجربة",
    shortDescription: "يوجهك لإكمال الملف الدراسي واختيار المواد وتحسين استخدام التطبيق.",
    availability: "partial",
    accentColor: colors.characters.rasheed,
    image: getCharacterImage("rasheed"),
    thumbnail: getCharacterThumbnail("rasheed"),
  },
  {
    key: "sada",
    route: "Sada",
    name: "صدى",
    role: "الصوت والمحادثة",
    shortDescription: "واجهة تعريفية فقط في هذه المرحلة، بدون تجربة صوتية فعلية.",
    availability: "soon",
    accentColor: colors.characters.sada,
    image: getCharacterImage("sada"),
    thumbnail: getCharacterThumbnail("sada"),
  },
];

export const characterStatusLabel: Record<CharacterAvailability, string> = {
  available: "متاح",
  partial: "متاح جزئيًا",
  soon: "قريبًا",
};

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
