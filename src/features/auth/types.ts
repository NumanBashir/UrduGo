export type AuthFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  email?: string;
  fieldErrors?: {
    email?: string;
    token?: string;
  };
};

export type ProfileFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: {
    displayName?: string;
    ageConfirmed?: string;
  };
};

export const initialAuthFormState: AuthFormState = { status: "idle" };
export const initialProfileFormState: ProfileFormState = { status: "idle" };
