# Rebrand KEEP list (REQ-001, phase A)

Phase A changes only what a user sees: visible text, icons, splash screens,
logos and brand color tokens. Code identifiers, comments, logs, docs, scripts,
test fixtures and wire or persisted values keep the Buzz name. This file lists
only the Buzz branding a user can still see, or could see in an edge case, and
why it stays.

| What the user can see | Where | Why it stays |
| --- | --- | --- |
| `buzz://` links, for example when a message or agent-creation link is copied or shared | `android/app/src/main/AndroidManifest.xml`, `ios/Runner/Info.plist`, `lib/shared/deeplink/` | Deep-link scheme shared with desktop and existing links. Renaming it needs a coordinated requirement. |
| "Buzz Huddle (buzz.huddles/v1)" as the description of a Huddle's backing channel | `lib/features/channels/channel_huddle_actions.dart` | Wire marker that desktop and mobile parse to find Huddle rooms. The backing channel is hidden, so users normally never see it. Desktop keeps the same value. |
| App name "Buzz (&lt;worktree&gt;)" on the launcher | `android/app/build.gradle.kts`, `ios/Flutter/WorktreeOverrides.xcconfig` (generated) | Developer-only debug builds made from a git worktree. Release and internal builds show "Colmenis". |
| Bee illustration in the animated onboarding swarm | `assets/images/welcome-bee.svg` | Not part of the A1 v3.1 kit. Waiting on Marketing to replace or remove it. |
| Blue and yellow onboarding background | `assets/images/shell-gradient.png` | No logo, but uses the old palette. Waiting on Marketing for a Colmenis background. |
| Animated noise effect and ink tint on the onboarding wordmark | `lib/features/pairing/pairing_page/onboarding_wordmark.dart`, `shaders/onboarding_wordmark.frag` | The artwork is the v3.1 lockup, but the kit forbids effects and recoloring. Desktop removed its shader in REQ-001-T1; mobile follows in a separate change. |
| Branded gradient at the top of the default theme | `lib/shared/theme/buzz_theme.dart`, `lib/shared/theme/app_theme.dart` | Mirrors the desktop sidebar gradient, which REQ-001-T1 left unchanged. Changes together with desktop. |

Not user-visible, so not listed per hit: the relay User-Agent `Buzz-Mobile`,
the persisted theme names `buzz` and `buzz-dark`, log and exception messages
that never reach the UI, the Dart package name `buzz_mobile`, `Buzz*` classes,
`BuzzPushKit`, `BUZZ_*` build settings, asset file names, Nostr tags and kinds,
and storage keys.
