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
- The iOS and Android sign-in allow-lists accept only exact Colmenis BuilderLab
  hosts and the `/api/goose/v1/auth/login` path. Release builds allow only
  `builderlab.colmenis.ai`; the dev and local hosts are compiled in for Debug
  builds only (`#if DEBUG` on iOS, `BuildConfig.DEBUG` on Android). The public
  Builderlab hosts are removed. Dev-host sign-in therefore needs a debug build.
- Display name is "Colmenis" (iOS `APP_DISPLAY_NAME`, Android `app_name`).
- Internal build defines per environment in `config/colmenis/`, with
  `mobile-run-colmenis` and `mobile-build-android-colmenis` recipes.
- Default hosted community suffix for builds without a Builderlab is
  `relay.colmenis.ai`.
- Colmenis rebrand, phase A (REQ-001): user-visible "Buzz" text in Dart and
  native iOS strings reads "Colmenis"; app icons, adaptive icon, splash
  screens and the in-app mark and wordmark come from the Colmenis A1 v3.1
  brand kit; light `primary` is Navy `#0A2431`, the `AppColors` accent and
  dark-mode `tertiary` are Honey `#DDA04A`. Code identifiers, asset file
  names, wire strings, storage keys and deep-link schemes are unchanged.
