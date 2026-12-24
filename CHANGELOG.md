# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-03

### Added

- First version of the Sony Projector integration, created from the Gladys JavaScript template: turn a Sony projector on or off and read its state locally over SDCP (power switch, polled state).
- Scene triggers `power_changed` and `projector_unreachable`, scene actions `turn_on`, `turn_off` and `refresh_status`, and a `projector` dashboard widget.
- "Test the connection" button in the configuration; manifest texts in English, French, German and Spanish.

### Changed

- The SDK was already at its latest version (0.16.1).

### Removed

- The template demo devices, weather driver, demo scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-sony-projector/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-sony-projector/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-sony-projector/releases/tag/v1.1.0
