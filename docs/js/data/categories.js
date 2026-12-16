// Тэмцээний төрөл, түвшин, цол, барилтын жагсаалт. Нэр нь орчуулгын түлхүүр.
// Төрөл бүрийн шаардлага: gender (m/f/mixed), doubles (хос эсэх).
export const CATEGORIES = {
  ms: { key: "cat.ms", icon: "fa-person", gender: "m", doubles: false },
  ws: { key: "cat.ws", icon: "fa-person-dress", gender: "f", doubles: false },
  md: { key: "cat.md", icon: "fa-user-group", gender: "m", doubles: true },
  wd: { key: "cat.wd", icon: "fa-user-group", gender: "f", doubles: true },
  xd: { key: "cat.xd", icon: "fa-people-arrows", gender: "mixed", doubles: true },
  u18b: { key: "cat.u18b", icon: "fa-child", gender: "m", doubles: false },
  u18g: { key: "cat.u18g", icon: "fa-child-dress", gender: "f", doubles: false },
  vet: { key: "cat.vet", icon: "fa-medal", gender: "any", doubles: false },
};

export const LEVELS = ["national", "open", "regional", "youth", "veteran"];

export const RANKS = ["ihm", "sm", "smk", "r1", "r2", "r3", "none"];

export const GRIPS = ["sh-off", "sh-all", "sh-def", "ph"];

// 22 аймаг/хот: map.svg-ийн id → нэр
export const AIMAGS = {
  MN1: { mn: "Улаанбаатар", en: "Ulaanbaatar" },
  MN035: { mn: "Орхон", en: "Orkhon" },
  MN037: { mn: "Дархан-Уул", en: "Darkhan-Uul" },
  MN039: { mn: "Хэнтий", en: "Khentii" },
  MN041: { mn: "Хөвсгөл", en: "Khuvsgul" },
  MN043: { mn: "Ховд", en: "Khovd" },
  MN046: { mn: "Увс", en: "Uvs" },
  MN047: { mn: "Төв", en: "Tuv" },
  MN049: { mn: "Сэлэнгэ", en: "Selenge" },
  MN051: { mn: "Сүхбаатар", en: "Sukhbaatar" },
  MN053: { mn: "Өмнөговь", en: "Umnugovi" },
  MN055: { mn: "Өвөрхангай", en: "Uvurkhangai" },
  MN057: { mn: "Завхан", en: "Zavkhan" },
  MN059: { mn: "Дундговь", en: "Dundgovi" },
  MN061: { mn: "Дорнод", en: "Dornod" },
  MN063: { mn: "Дорноговь", en: "Dornogovi" },
  MN064: { mn: "Говьсүмбэр", en: "Govisumber" },
  MN065: { mn: "Говь-Алтай", en: "Govi-Altai" },
  MN067: { mn: "Булган", en: "Bulgan" },
  MN069: { mn: "Баянхонгор", en: "Bayankhongor" },
  MN071: { mn: "Баян-Өлгий", en: "Bayan-Ulgii" },
  MN073: { mn: "Архангай", en: "Arkhangai" },
};

// Улаанбаатараас аймгийн төв хүртэлх ойролцоо зай (км) — зардлын тооцоонд
export const DISTANCE_KM = {
  MN1: 0, MN035: 370, MN037: 220, MN039: 330, MN041: 670, MN043: 1420, MN046: 1340, MN047: 50,
  MN049: 310, MN051: 560, MN053: 575, MN055: 430, MN057: 980, MN059: 260, MN061: 655, MN063: 460,
  MN064: 230, MN065: 1000, MN067: 330, MN069: 630, MN071: 1640, MN073: 470,
};
