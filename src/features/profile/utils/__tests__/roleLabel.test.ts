import { roleLabel } from "../roleLabel";

it("maps known roles to Arabic and hides unknown ones", () => {
  expect(roleLabel("student")).toBe("طالب");
  expect(roleLabel("super_admin_x")).toBeNull();
  expect(roleLabel(undefined)).toBeNull();
});
