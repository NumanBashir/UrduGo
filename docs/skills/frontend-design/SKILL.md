---
name: frontend-design
description: Use when creating or redesigning websites, landing pages, web apps, dashboards, interface components or visual design systems, including UI critiques and frontend code. Skip backend-only work and ordinary prose.
license: See LICENSE.txt
---

# Frontend Design

*Modified from Anthropic’s frontend-design for chat, design reviews and optional implementation. The accompanying LICENSE.txt contains the Apache 2.0 terms.*

## When to use

Match the requested output. For a critique, prioritize fixes by user impact. For a concept, give layout, content and interactions. For a build, deliver working code in the requested stack or a complete self-contained example for a small standalone page. Never require a project just to explore an idea.

## Workflow

1. Establish the subject, audience and primary action. Use existing brand constraints and actual content. If the subject is missing, propose a specific brief or ask the one question that determines the design. Avoid inventing real endorsements, client outcomes, pricing or statistics.
2. Plan a visual system before coding. Identify the characteristic moment, choose a compact palette of named colors with values, type roles, alignment, spacing, hierarchy and a mobile layout. Use the [design review notes](references/design-review.md) to compare the concept against the brief. If an unrelated business could use it unchanged, make a choice specific to the subject.
3. Spend visual emphasis in one place. For a service page, show the service in action and a clear next step. For a dashboard, start with the question the viewer must answer. Make motion purposeful. Use consistent labels and show how to recover from errors.
4. Build or describe the requested experience. Prefer existing components when available. Keep CSS scope predictable, use semantic controls and preserve keyboard interaction. Avoid hidden network calls and unrequested tracking. Identify simulated actions and sample data. Never present an unconnected form as a working submission.
5. Review narrow and wide layouts, zoom, contrast, keyboard focus, touch targets, text wrapping, reduced motion and relevant loading, empty, error and success states. Exercise the key flow when a preview is available. If inspection was static, be clear about what remains untested.

## Quality criteria

The first view communicates the primary task. Design choices follow the specific subject, the layout survives long content and small screens, and the main action has visible feedback. Deliver the requested artifact without a mandatory design interview.

---
Modified for conversational use. Adapted from Anthropic (frontend-design). See LICENSE.txt.
