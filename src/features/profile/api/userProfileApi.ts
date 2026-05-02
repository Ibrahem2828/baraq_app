import { updateCurrentUserApi } from "../../auth/api/authApi";
import type { User, UserUpdateRequest } from "../../auth/types";

export const patchCurrentUserApi = async (payload: UserUpdateRequest): Promise<User> =>
  updateCurrentUserApi(payload);
