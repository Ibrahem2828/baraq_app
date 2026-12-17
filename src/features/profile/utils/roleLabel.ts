const roleLabels: Record<string, string> = {
  student: "طالب",
  teacher: "معلم",
  organization_admin: "مشرف جهة تعليمية",
  admin: "مشرف",
};

/** Arabic role name, or null when the role is unknown (the row is then hidden, not shown raw). */
export const roleLabel = (role: string | null | undefined) => (role ? roleLabels[role] ?? null : null);
