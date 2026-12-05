# Modifications

This repository is an enterprise fork of Block's `buzz-mobile`
(Apache-2.0, "Copyright 2026 Block, Inc."). `LICENSE` and all upstream
copyright headers are unchanged.

Modified by aiGentis - Gentis Global Services, 2026. Changes so far, kept to
configuration and branding so upstream merges stay cheap:

- Android `applicationId`, iOS bundle identifiers and the browser sign-in
  callback scheme are `com.colmenis.buzz.mobile` (`com.colmenis.buzz.dev.mobile`
  for iOS debug). The Android Kotlin `namespace` and package directories keep
  the upstream `xyz.block.buzz.mobile` name to avoid renaming source trees.
- The iOS sign-in allow-list accepts only exact Colmenis BuilderLab hosts
  (local hosts in Debug builds only); the public Builderlab hosts are removed.
- Display name is "Colmenis" (iOS `APP_DISPLAY_NAME`, Android `app_name`).
- Internal build defines per environment in `config/colmenis/`, with
  `mobile-run-colmenis` and `mobile-build-android-colmenis` recipes.
- Default hosted community suffix for builds without a Builderlab is
  `relay.colmenis.com`.
