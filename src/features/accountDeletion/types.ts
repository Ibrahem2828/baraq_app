export type AccountDeleteReauthType = "password" | "otp" | "none";

/** Opaque until the owner supplies the backend request schema. */
export type AccountDeleteRequest = Readonly<Record<string, unknown>>;

/** Opaque until the owner supplies the backend success schema. */
export type AccountDeleteSuccess = Readonly<Record<string, unknown>>;

export interface AccountDeletionAdapter {
  deleteAccount(request: AccountDeleteRequest): Promise<AccountDeleteSuccess>;
}

export type AccountDeletionContract = {
  method: string;
  path: string;
  reauthType: AccountDeleteReauthType | "";
  requestSchema: string;
  successResponse: string;
  errorResponses: string;
};
