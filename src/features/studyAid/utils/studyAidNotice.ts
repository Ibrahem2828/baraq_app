import { isHealthFaculty } from "../../profile/utils/studentType";

export const STUDY_AID_NOTICE_TITLE = "مساعد دراسي، لا مرجع سريري";
export const STUDY_AID_NOTICE_TEXT =
  "ناتج الذكاء الاصطناعي وسيلة مساعدة للدراسة وقد يحتوي أخطاء. تحقّق دائمًا من كتاب مقررك أو أستاذك، ولا تستخدمه في أي قرار يخص مريضًا.";

/** The AI study-aid notice is shown only to students whose profile has a health faculty. */
export const shouldShowStudyAidNotice = (faculty: unknown): boolean => isHealthFaculty(faculty);
