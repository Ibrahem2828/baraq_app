import type { CharacterKey } from "../../../config/constants";
import { assets } from "../../../assets/assets";
import { isCharacterAvailable } from "../../../config/featureFlags";

export type CharacterDefinition = {
  key: CharacterKey;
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
    name: "خُطى",
    role: "تنظيم اليوم والخطط",
    shortDescription: "ترتّب مهامك اليومية والأسبوعية وتربطك بخططك الدراسية.",
    image: getCharacterImage("khota"),
    thumbnail: getCharacterThumbnail("khota"),
  },
  {
    key: "fahes",
    name: "فاحص",
    role: "الاختبارات والمراجعة",
    shortDescription: "يساعدك على إنشاء الاختبارات ومراجعة نتائجك بعد كل محاولة.",
    image: getCharacterImage("fahes"),
    thumbnail: getCharacterThumbnail("fahes"),
  },
  {
    key: "kholasa",
    name: "خلاصة",
    role: "التلخيص والمراجعة السريعة",
    shortDescription: "تُتاح للمصادر والمجموعات التي يحددها الخادم.",
    image: getCharacterImage("kholasa"),
    thumbnail: getCharacterThumbnail("kholasa"),
  },
  {
    key: "rasheed",
    name: "رشيد",
    role: "الإرشاد والتوصيات",
    shortDescription: "يوجهك لإكمال الملف الدراسي واختيار المواد وتحسين استخدام التطبيق.",
    image: getCharacterImage("rasheed"),
    thumbnail: getCharacterThumbnail("rasheed"),
  },
  {
    key: "sada",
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

export const getCharacterDefinition = (key: CharacterKey) =>
  characterDefinitions.find((character) => character.key === key);
