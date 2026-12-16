/** Arabic number agreement for "task": 1 مهمة واحدة, 2 مهمتان, 3-10 مهام, 11+ مهمة. */
export const formatTaskCount = (count: number) => {
  if (count === 0) {
    return "لا مهام";
  }

  if (count === 1) {
    return "مهمة واحدة";
  }

  if (count === 2) {
    return "مهمتان";
  }

  return count <= 10 ? `${count} مهام` : `${count} مهمة`;
};
