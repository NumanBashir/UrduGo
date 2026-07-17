"use client";

import { useState } from "react";

import { Markhor, type MarkhorState } from "@/components/mascot/markhor";
import { usePreferences } from "@/components/preferences/preferences-provider";
import { UrduText } from "@/components/typography/urdu-text";
import {
  Button,
  Card,
  Dialog,
  Feedback,
  Icon,
  IconButton,
  Input,
  Progress,
} from "@/components/ui";

const mascotStates: MarkhorState[] = [
  "welcome",
  "celebrate",
  "encourage",
  "thinking",
  "sad",
];

export function ShowcaseClient() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const {
    urduTextSize,
    setUrduTextSize,
    motionPreference,
    setMotionPreference,
  } = usePreferences();

  return (
    <div className="gap-section-sm grid">
      <section aria-labelledby="type-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Language and type
          </p>
          <h2 id="type-heading" className="text-heading mt-1">
            English, Roman Urdu, and Urdu
          </h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="grid gap-4">
            <p className="text-ltr text-body-lg">
              English stays clear and left-to-right.
            </p>
            <p className="text-ltr text-body-lg">Roman Urdu: Aap kaise hain?</p>
            <p className="text-mixed text-body-lg">
              Unit 1 — اردو کے بنیادی حروف — starts here.
            </p>
          </Card>
          <Card className="grid gap-3">
            <UrduText className="block text-2xl">
              آپ کیسے ہیں؟ میں بالکل ٹھیک ہوں۔
            </UrduText>
            <UrduText script="nastaliq" className="text-primary block text-3xl">
              سیکھنے کا سفر آج سے شروع کریں
            </UrduText>
          </Card>
        </div>
      </section>

      <section aria-labelledby="controls-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Controls
          </p>
          <h2 id="controls-heading" className="text-heading mt-1">
            Actions and inputs
          </h2>
        </div>
        <Card className="grid gap-6">
          <div className="flex flex-wrap gap-3">
            <Button>
              <Icon name="sparkle" />
              Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Quiet action</Button>
            <Button variant="danger">Remove</Button>
            <Button loading>Checking</Button>
            <IconButton label="Open menu">
              <Icon name="menu" />
            </IconButton>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Display name"
              placeholder="Your name"
              hint="This will appear on your learner profile."
            />
            <Input
              label="Lesson answer"
              defaultValue="kitab"
              error="Try the Urdu word shown above."
            />
          </div>
          <div>
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              Open accessible dialog
            </Button>
            <Dialog
              open={dialogOpen}
              onOpenChange={setDialogOpen}
              title="Pause this lesson?"
              description="Your completed answers will remain saved."
            >
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Keep learning
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setDialogOpen(false)}
                >
                  Pause lesson
                </Button>
              </div>
            </Dialog>
          </div>
        </Card>
      </section>

      <section aria-labelledby="feedback-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Progress and feedback
          </p>
          <h2 id="feedback-heading" className="text-heading mt-1">
            Meaning beyond color
          </h2>
        </div>
        <Card className="grid gap-5">
          <Progress label="Lesson progress" value={3} max={5} />
          <div className="grid gap-3 lg:grid-cols-2">
            <Feedback tone="success" title="Correct answer">
              The check icon and message confirm success.
            </Feedback>
            <Feedback tone="danger" title="Not quite">
              The warning symbol and explanation identify the issue.
            </Feedback>
            <Feedback tone="warning" title="Streak at risk">
              Complete one lesson today to continue it.
            </Feedback>
            <Feedback tone="info" title="Helpful context">
              Roman Urdu can be enabled during early lessons.
            </Feedback>
          </div>
        </Card>
      </section>

      <section aria-labelledby="preferences-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Preferences
          </p>
          <h2 id="preferences-heading" className="text-heading mt-1">
            Readable Urdu and comfortable motion
          </h2>
        </div>
        <Card className="grid gap-5 md:grid-cols-2">
          <label className="grid gap-2 font-semibold" htmlFor="urdu-size">
            Urdu text size
            <select
              id="urdu-size"
              value={urduTextSize}
              onChange={(event) =>
                setUrduTextSize(event.target.value as typeof urduTextSize)
              }
              className="rounded-control border-border-strong bg-surface min-h-12 border px-4"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </label>
          <label
            className="grid gap-2 font-semibold"
            htmlFor="motion-preference"
          >
            Motion
            <select
              id="motion-preference"
              value={motionPreference}
              onChange={(event) =>
                setMotionPreference(
                  event.target.value as typeof motionPreference,
                )
              }
              className="rounded-control border-border-strong bg-surface min-h-12 border px-4"
            >
              <option value="system">Match device</option>
              <option value="reduced">Reduce motion</option>
              <option value="full">Allow motion</option>
            </select>
          </label>
          <UrduText className="bg-primary-soft rounded-control col-span-full block p-4 text-2xl">
            یہ عبارت آپ کی منتخب کردہ تحریری جسامت دکھاتی ہے۔
          </UrduText>
        </Card>
      </section>

      <section aria-labelledby="mascot-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Mascot states
          </p>
          <h2 id="mascot-heading" className="text-heading mt-1">
            Miro the Markhor placeholder
          </h2>
        </div>
        <Card className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {mascotStates.map((state) => (
            <figure
              key={state}
              className="grid justify-items-center gap-2 text-center"
            >
              <Markhor state={state} size="sm" />
              <figcaption className="text-label capitalize">{state}</figcaption>
            </figure>
          ))}
        </Card>
      </section>

      <section aria-labelledby="stress-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Layout stress test
          </p>
          <h2 id="stress-heading" className="text-heading mt-1">
            Long content and narrow screens
          </h2>
        </div>
        <Card>
          <p className="text-body text-muted max-w-prose break-words">
            UrduGo must remain understandable when instructions become much
            longer than expected, when a learner increases Urdu text size, and
            when English, Roman Urdu, and اردو appear together inside the same
            responsive card without clipping, horizontal scrolling, or confusing
            reading order.
          </p>
        </Card>
      </section>
    </div>
  );
}
