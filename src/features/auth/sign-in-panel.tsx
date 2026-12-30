"use client";

import { useActionState } from "react";

import { Button, Card, Feedback, Input } from "@/components/ui";

import {
  requestEmailOtpAction,
  signInWithGoogleAction,
  verifyEmailOtpAction,
} from "./actions";
import { initialAuthFormState } from "./types";

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.98-.9 6.63-2.37l-3.24-2.54c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.92A6.02 6.02 0 0 1 6.07 12c0-.67.12-1.32.32-1.92V7.46H3.04A10 10 0 0 0 2 12c0 1.63.39 3.17 1.04 4.54l3.35-2.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.78.5 3.82 1.49l2.88-2.88A9.65 9.65 0 0 0 12 2a10 10 0 0 0-8.96 5.46l3.35 2.62C7.18 7.71 9.39 5.95 12 5.95Z"
      />
    </svg>
  );
}

export function SignInPanel({
  nextPath,
  notice,
  googleEnabled,
}: {
  nextPath: string;
  notice?: "signed-out" | "deleted";
  googleEnabled: boolean;
}) {
  const [emailState, requestEmailAction, emailPending] = useActionState(
    requestEmailOtpAction,
    initialAuthFormState,
  );
  const [otpState, verifyOtpAction, otpPending] = useActionState(
    verifyEmailOtpAction,
    initialAuthFormState,
  );
  const [googleState, googleAction, googlePending] = useActionState(
    signInWithGoogleAction,
    initialAuthFormState,
  );
  const codeWasSent = emailState.status === "success" && emailState.email;

  return (
    <Card elevated className="grid gap-6 sm:p-8">
      {notice === "deleted" && (
        <Feedback tone="success" title="Account deleted">
          <p>Your UrduGo account and learning history have been removed.</p>
        </Feedback>
      )}
      {notice === "signed-out" ? (
        <Feedback tone="success" title="You are signed out">
          <p>Your UrduGo session ended safely.</p>
        </Feedback>
      ) : null}

      <form action={googleAction} className="grid gap-3">
        <input type="hidden" name="next" value={nextPath} />
        <Button
          type="submit"
          variant="secondary"
          size="lg"
          loading={googlePending}
          disabled={!googleEnabled}
          className="w-full"
        >
          <GoogleMark />
          Continue with Google
        </Button>
        <p className="text-caption text-muted text-center">
          {googleEnabled
            ? "Use your Google account. UrduGo receives your basic name and email, never your Google password."
            : "Google sign-in will become available after its provider credentials are connected. Use email for now."}
        </p>
        {googleState.status === "error" ? (
          <Feedback tone="danger" title="Google sign-in did not start">
            <p>{googleState.message}</p>
          </Feedback>
        ) : null}
      </form>

      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="bg-border h-px flex-1" />
        <span className="text-caption text-muted font-semibold uppercase">
          or use email
        </span>
        <span className="bg-border h-px flex-1" />
      </div>

      <form action={requestEmailAction} className="grid gap-4" noValidate>
        <input type="hidden" name="next" value={nextPath} />
        <Input
          id="sign-in-email"
          name="email"
          type="email"
          label="Email address"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={emailState.email}
          error={emailState.fieldErrors?.email}
          hint="We will email a secure one-use link or code. No password is required."
        />
        <Button
          type="submit"
          size="lg"
          loading={emailPending}
          className="w-full"
        >
          {codeWasSent ? "Send a new email" : "Email me a sign-in link or code"}
        </Button>
        {emailState.status === "error" && emailState.message ? (
          <Feedback tone="danger" title="Code not sent">
            <p>{emailState.message}</p>
          </Feedback>
        ) : null}
      </form>

      {codeWasSent ? (
        <form action={verifyOtpAction} className="grid gap-4" noValidate>
          <input type="hidden" name="email" value={emailState.email} />
          <input type="hidden" name="next" value={nextPath} />
          <Feedback tone="success" title="Check your inbox">
            <p>
              Use the secure link sent to <strong>{emailState.email}</strong>,
              or enter the six-digit code below if your email includes one.
              Either option can be used only once.
            </p>
          </Feedback>
          <Input
            id="sign-in-code"
            name="token"
            label="Six-digit code"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            error={otpState.fieldErrors?.token}
            className="text-center font-mono text-xl tracking-[0.35em]"
          />
          <Button
            type="submit"
            size="lg"
            loading={otpPending}
            className="w-full"
          >
            Verify and continue
          </Button>
          {otpState.status === "error" && otpState.message ? (
            <Feedback tone="danger" title="Code not accepted">
              <p>{otpState.message}</p>
            </Feedback>
          ) : null}
        </form>
      ) : null}
    </Card>
  );
}
