import { PrivacyControls } from "@/features/privacy/controls";
import Link from "next/link";
import { Card, Icon } from "@/components/ui";
import {
  requireViewer,
  currentViewerIsAdmin,
} from "@/features/auth/data-access";
import { ProfileForm } from "@/features/auth/profile-form";
import { getOnboardingData } from "@/features/learner-profile/onboarding-data";
import { OnboardingPreferencesForm } from "@/features/learner-profile/onboarding-preferences-form";

function initials(displayName: string) {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function ProfilePage() {
  const viewer = await requireViewer("/profile");
  const onboarding = viewer.onboardingCompletedAt
    ? await getOnboardingData(viewer.id)
    : null;

  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <p className="text-label text-primary tracking-[0.18em] uppercase">
          Your account
        </p>
        <h1 className="text-title tracking-tight">Profile</h1>
        <p className="text-body-lg text-muted max-w-2xl">
          Keep your learner identity simple and confirm that UrduGo is suitable
          for your age.
        </p>
        {(await currentViewerIsAdmin()) && (
          <Link
            href="/admin"
            className="text-primary min-h-touch inline-flex items-center gap-2 font-bold underline"
          >
            <Icon name="layers" />
            Open admin board
          </Link>
        )}
      </section>

      <Card elevated className="grid gap-6 md:grid-cols-[auto_1fr]">
        <div className="grid content-start justify-items-center gap-3">
          <div className="bg-primary-soft text-primary flex size-24 items-center justify-center rounded-full text-2xl font-bold">
            {initials(viewer.displayName) || <Icon name="profile" size={36} />}
          </div>
          <p className="text-caption text-muted">Avatar upload comes later</p>
        </div>
        <div className="grid gap-6">
          <div>
            <p className="text-caption text-muted">Signed-in email</p>
            <p className="mt-1 font-semibold break-all">
              {viewer.email ?? "Email unavailable"}
            </p>
          </div>
          <ProfileForm
            displayName={viewer.displayName}
            ageConfirmed13Plus={viewer.ageConfirmed13Plus}
          />
        </div>
      </Card>

      {onboarding ? (
        <Card elevated className="grid gap-6">
          <div>
            <p className="text-label text-primary tracking-[0.18em] uppercase">
              Learning preferences
            </p>
            <h2 className="text-heading mt-1">Adjust your Urdu plan</h2>
            <p className="text-body text-muted mt-2 max-w-2xl">
              Update the answers from onboarding without resetting lesson
              progress or locking any content.
            </p>
          </div>
          <OnboardingPreferencesForm onboarding={onboarding} />
          <p className="text-muted">
            Goal changes apply from your next study day if you’ve already
            started today.
          </p>
          <Link
            href="/progress#settings"
            className="text-primary font-bold underline"
          >
            Manage time zone and leaderboard privacy
          </Link>
        </Card>
      ) : null}
      <PrivacyControls
        id={viewer.id}
        email={viewer.email ?? viewer.displayName}
      />
    </div>
  );
}
