import type { AccountDeletionContract } from "./types";

const value = (name: string): string => process.env[name]?.trim() ?? "";
const invalid = (input: string): boolean => !input || /blocked|placeholder|\.invalid|\[.+\]/i.test(input);

export const accountDeletionContract: AccountDeletionContract = {
  method: value("EXPO_PUBLIC_ACCOUNT_DELETE_METHOD"),
  path: value("EXPO_PUBLIC_ACCOUNT_DELETE_PATH"),
  reauthType: value("EXPO_PUBLIC_ACCOUNT_DELETE_REAUTH_TYPE") as AccountDeletionContract["reauthType"],
  requestSchema: value("EXPO_PUBLIC_ACCOUNT_DELETE_REQUEST_SCHEMA"),
  successResponse: value("EXPO_PUBLIC_ACCOUNT_DELETE_SUCCESS_RESPONSE"),
  errorResponses: value("EXPO_PUBLIC_ACCOUNT_DELETE_ERROR_RESPONSES"),
};

export const isAccountDeletionContractComplete =
  Object.values(accountDeletionContract).every((item) => !invalid(item)) &&
  ["password", "otp", "none"].includes(accountDeletionContract.reauthType);
