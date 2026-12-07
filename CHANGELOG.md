# Changelog

## [5.3.0] - 2026-12-07

- Find announcement translations with standards-compliant BCP 47 lookup (case-insensitive, falls back to less specific tags)
- Fall back to the default announcements if no translation matches
- Clear the announcer live region after announcing

## [5.2.2] - 2026-11-29

- Fix keyboard focus when using `visit.a11y.focus` with natively focusable elements

## [5.2.1] - 2026-06-12

- Fix a regression introduced in `v5.2.0` where typescript types weren't exported correctly

## [5.2.0] - 2026-06-10

- Add support for moving focus immediately after content was replaced

## [5.1.0] - 2026-05-07

- Prioritize `h1` inside `main` for announcements
- Allow multiple heading selectors to be tried in order

## [5.0.0] - 2024-04

This is a complete overhaul of the plugin, based on extensive feedback and testing in screen
readers. Some breaking changes have been made to improve the defaults. If you haven't customized the
plugin options, it's safe to upgrade, otherwise consult the readme.

- Rethink announcements: use assertive live region and announce after a delay (@ScoobyDid)
- Focus `body` on navigation instead of `main`
- Only use `h1` for announcements by default, ignore `h2`
- Disable animations by default if users prefer reduced motion
- Correctly exclude `inert` elements from autofocus
- Tested in VoiceOver, JAWS and NVDA

## [4.5.2] - 2024-04-15

- Use fallback announcement for unknown languages

## [4.5.1] - 2024-04-02

- Fix the type signature of `AnnouncementTranslations`

## [4.5.0] - 2023-11-21

- Add option to focus `autofocus` elements

## [4.4.2] - 2023-10-26

- Add new method `swup.announce` for programmatically announcing something

## [4.4.1] - 2023-09-25

- Use `@swup/cli` for bundling

## [4.4.0] - 2023-09-19

- Add support for multi-language page announcements

## [4.3.0] - 2023-08-30

- Allow overriding or disabling focus selector per visit
- Fix issue where reduced motion feature would animate history visits

## [4.2.0] - 2023-08-20

- Allow disabling animations if users prefer reduced motion

## [4.1.0] - 2023-07-30

- Port to TypeScript

## [4.0.0] - 2023-07-26

- Update for swup 4 compatibility

## [3.0.0] - 2023-03-10

- Switch to microbundle
- Export native ESM module

## [2.1.0] - 2022-08-21

- Set `aria-busy` on html element during transitions

## [2.0.0] - 2021-03-15

- Fix bundle name

## [1.0.0] - 2020-08-10

- Initial release

[5.3.0]: https://github.com/swup/a11y-plugin/releases/tag/5.3.0
[5.2.2]: https://github.com/swup/a11y-plugin/releases/tag/5.2.2
[5.2.1]: https://github.com/swup/a11y-plugin/releases/tag/5.2.1
[5.2.0]: https://github.com/swup/a11y-plugin/releases/tag/5.2.0
[5.1.0]: https://github.com/swup/a11y-plugin/releases/tag/5.1.0
[5.0.0]: https://github.com/swup/a11y-plugin/releases/tag/5.0.0
[4.5.2]: https://github.com/swup/a11y-plugin/releases/tag/4.5.2
[4.5.1]: https://github.com/swup/a11y-plugin/releases/tag/4.5.1
[4.5.0]: https://github.com/swup/a11y-plugin/releases/tag/4.5.0
[4.4.2]: https://github.com/swup/a11y-plugin/releases/tag/4.4.2
[4.4.1]: https://github.com/swup/a11y-plugin/releases/tag/4.4.1
[4.4.0]: https://github.com/swup/a11y-plugin/releases/tag/4.4.0
[4.3.0]: https://github.com/swup/a11y-plugin/releases/tag/4.3.0
[4.2.0]: https://github.com/swup/a11y-plugin/releases/tag/4.2.0
[4.1.0]: https://github.com/swup/a11y-plugin/releases/tag/4.1.0
[4.0.0]: https://github.com/swup/a11y-plugin/releases/tag/4.0.0
[3.0.0]: https://github.com/swup/a11y-plugin/releases/tag/3.0.0
[2.1.0]: https://github.com/swup/a11y-plugin/releases/tag/2.1.0
[2.0.0]: https://github.com/swup/a11y-plugin/releases/tag/2.0.0
[1.0.0]: https://github.com/swup/a11y-plugin/releases/tag/1.0.0
