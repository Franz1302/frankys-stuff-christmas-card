# Franky's Seasonal Fun Card

**Formerly Franky's Christmas Card.** Seasonal overlay animations for Home Assistant dashboards. Christmas, Halloween, St. Martin, St. Nicholas and Silvester animations with sound share one schedule and a compact customizable control card.

![Franky's Seasonal Fun Card preview](https://raw.githubusercontent.com/Franz1302/frankys-stuff-christmas-card/v0.6.1/assets/preview.jpg)

## Existing Christmas Card users — important

**This is an update to the same HACS repository. Do not uninstall Christmas Card or add a second repository.**

The repository address and HACS resource filename remain unchanged. Existing cards using `type: custom:frankys-christmas-card` continue to work and open the new controls. The default season is Christmas. Existing per-browser settings are migrated when they are still available. A one-time bilingual notice explains the rename.

If you previously installed a separate Seasonal beta resource under `/local/frankys-seasonal/`, remove that *separate beta resource* before using the HACS release to avoid duplicate schedulers.

## New installation

In **Settings → Marketplace** (or HACS on older Home Assistant versions), add this custom repository under **Dashboard**: `https://github.com/Franz1302/frankys-stuff-christmas-card` and install **Franky's Seasonal Fun Card**.

Add a card:

```yaml
type: custom:frankys-seasonal-card
```

The repository URL retains the original `christmas-card` slug for safe upgrades.

## Version 0.6.0 — New Year's Eve / Silvester

- **Deutsch:** Bei aktivierter automatischer Feiertagsauswahl wählt die Karte vom 27. bis 30. Dezember den Fehlstart und ausschließlich am 31. Dezember das Feuerwerk. Maßgeblich ist das lokale Datum des Anzeigegeräts. Am 1. Januar gibt es keinen automatischen Silvester-Auftritt. Auftrittszeiten und Tonschalter gelten weiter. Ohne Jahreskalender kann „Silvester“ direkt in der Saison-Auswahl gewählt werden. Der Testauftritt zeigt außerhalb des 31. Dezember den Fehlstart.
- **English:** With automatic holiday selection enabled, the card shows the failed launch on December 27–30 and the fireworks only on local December 31. There is no automatic New Year's scene on January 1. The existing appearance schedule and sound settings still apply. Without the annual calendar, choose “New Year’s Eve” manually. Test appearance shows the failed launch outside December 31.

## Version 0.5.5 — Display triggers and playback

Open the card's visual editor to configure either setting.

- **Optional screen or motion trigger:** Select a binary sensor, switch, light or input boolean and set the cooldown in seconds. An `off` → `on` transition adds an appearance when the card is enabled and its time window and calendar allow it. Scheduled appearances continue independently. The cooldown applies to triggered appearances in the current dashboard session. A dashboard waking from standby can use a transition received in the previous 10 seconds.
- **Performance mode:** Enable it on dashboards used by older tablets such as the sixth-generation iPad. It loads smaller transparent animations for Santa, Christ Child, St. Martin and St. Nicholas, and uses lower rendering settings for Halloween and Santa's particles. The original media remain the default. Custom media still take priority.
- **St. Nicholas audio:** The card prepares the soundtrack ahead of automatic appearances and resumes its audio context when the dashboard returns from standby. If the browser requires a user gesture after loading the dashboard, tap the dashboard once to enable sound.

## Version 0.5.3 — Safari transparency hotfix

The Christkind source WebM **already has a real alpha channel**, but Apple Safari/iPadOS may play VP9 WebM without honoring transparency. On modern Safari/iPadOS, the card now automatically uses a **transparent 20 fps animated WebP** with a separate synchronized MP3 soundtrack. Chrome/Edge/Firefox keep the original WebM with embedded sound. No manual configuration required.

The new files are `dist/assets/christkind_lipsync_safari.webp` and `dist/assets/christkind_lipsync_safari.mp3`. They are derived from the original 15-second Christkind recording; its speech and movement are unchanged. Compatibility with older iOS 12 devices is **not guaranteed** and remains deferred.

## Version 0.5.2

- Christmas now supports **Santa**, **Christkind** or **both alternately**, selected directly under **Options → Who should appear?** on the card. Per-browser selection persists locally; child lock prevents changing it. The selected figures never play at the same time.
- Each figure has separate on/off, frequency, time window, size, volume and manual test controls. Advanced scheduling remains in the visual editor.
- Christkind is a 15-second transparent WebM video with embedded sound. Its asset must be present at `dist/assets/christkind_lipsync_transparent.webm` for a published HACS release.
- The former Christmas and seasonal animations, annual calendar, HACS custom-card name and dashboard UI remain compatible.
- Compatibility conversion for older iOS tablets is deliberately **not included** in this release. Standard browser media support and autoplay rules still apply.

## Version 0.4.2

**Fix for stale browser modules after HACS updates:** The bundled entry and every nested JavaScript import now carry the release version in their URLs. A regular page reload after HACS updates should load the new scripts without manually clearing the Silk/Chrome browser cache. An already open dashboard still needs to be reloaded or reopened to pick up any update. Existing settings remain unchanged.

## Version 0.4.1

This release adds the annual calendar, St. Martin and St. Nicholas animations with synchronized Mirelo sound. **All calendar edits made in the card are stored per browser** (not synced between displays). Audio generated on the Mirelo Free Plan is for non-commercial use only and must visibly credit Mirelo; code remains MIT, third-party media has separate terms. See [media attribution and restrictions](SEASONAL_ASSET_SOURCES.md).

## Version 0.5.4 — Display modes

- **Normal:** Full card, all controls visible.
- **Compact:** Status and Options visible.
- **Hidden:** No card space on the dashboard; automatic animations and sound keep running. The card remains editable in dashboard edit mode.

When the annual calendar is enabled, manually choosing a season overrides its selection **for the rest of that day**. On the next day, the calendar takes over again. The **Test** button plays a scene without changing the scheduled season. Each browser/display keeps its own settings.

The dashboard must be loaded for its browser-local scheduler to run; browser sound autoplay restrictions still apply.

## Features

- **Season** button: manual Christmas, Halloween, St. Martin, St. Nicholas or New Year’s Eve selection; the manual choice overrides the holiday calendar for the current date.
- Christmas: original Santa sleigh, bell sounds, transparent WebM and iPad/Safari WebP.
- Halloween: animated 3D marshmallow with walking, turning and bursting into smaller marshmallows, plus individual sounds.
- St. Martin: transparent animated WebP scene (`dist/assets/St_Martin_korrigiert.webp`) and synchronized Mirelo sound (`dist/assets/St_Martin_Mirelo_Ton_9s.mp3`), trimmed to the animation's 9.25-second duration. Sound follows the existing on/off switch; image, sound path and volume can be overridden in the visual editor.
- Optional annual holiday calendar, accessible directly in **Options → Annual calendar** in the card, or configurable in the visual editor/YAML. Enable/disable each holiday and configure inclusive yearly `MM-DD` date ranges, including ranges across New Year. On overlaps, priority is Halloween, St. Martin, St. Nicholas, Christmas, then New Year’s Eve.
- St. Nicholas: 15-second transparent cartoon animation with two donkeys and a synchronized Mirelo sound-effects track (`dist/assets/Nikolaus_ohne_Wasserzeichen_transparent.webp` and `dist/assets/Nikolaus_Mirelo_Ton_15s.mp3`). The soundtrack follows the card's sound toggle; the visual editor allows optional custom media paths and a volume override. A missing file displays a notice and does not affect other scenes.
- Shared local schedule: 1–10 random appearances/day, hourly, 1–2 / 3–8 / 5–10 / 10–20 minute patterns and user-defined minute interval, all within configurable start/end times.
- Enable, Sound, Test and Stop buttons; extra settings under **Options**.
- Visual editor with custom colors, opacity, rounding and optional scoped CSS.
- German/English language chosen automatically from Home Assistant (English fallback).
- Fully local runtime: Three.js r180 and GLTFLoader included; no CDN calls or cloud dependency.
- Each browser/display has independent settings and schedule. No HA automations or Browser Mod required.

**Playback compatibility:** WebGL is required for Halloween; browser autoplay policies may require an initial interaction to unlock sound, especially on Silk and Safari.

## Custom card CSS

In the visual editor, open **Customize card design → Advanced: custom CSS**. The CSS applies inside this card's shadow DOM, not to other dashboard cards or the animated overlays.

The card's design variables on `ha-card` are:

| Variable | Purpose |
| --- | --- |
| `--fs-seasonal-accent` | Accent color |
| `--fs-seasonal-background` | Card background |
| `--fs-seasonal-text` | Text color |
| `--fs-seasonal-border` | Border color |
| `--fs-seasonal-radius` | Corner radius |
| `--fs-seasonal-opacity` | Background opacity (0–1) |

Useful class selectors include `.heading`, `.name`, `.status`, `.season-trigger`, `.buttons`, `.options-trigger`, `.options-panel`, `.figure-picker`, and `.calendar-details`. For example:

```css
.name { font-size: 18px; }
.buttons button { border-radius: 12px; }
```

The visual color, radius, and opacity controls set the variables directly on the card. Ordinary CSS selectors can override the element styles; use the built-in controls to set those variables where possible.

## HACS and manual setup

The HACS entry deliberately stays `dist/frankys-christmas-card.js` to preserve automatic updates. The old YAML type is preserved as an alias. HACS distributes all supporting files from `dist/`, including `vendor/`, `assets/` and the original Christmas media.

Manual installations must copy all of `dist/` into one web directory and register its `frankys-christmas-card.js` as a JavaScript module. From v0.6.3, the bundled Christmas media are resolved relative to that module directory (including a custom directory under `/local/`). Existing stored default paths are recognized; custom media URLs are retained.

The annual calendar is optional and disabled by default. Its editable default periods are Halloween (25.10.–31.10.), St. Martin (08.11.–11.11.), St. Nicholas (01.12.–06.12.), Christmas (07.12.–26.12.) and New Year’s Eve (27.12.–31.12.). Enter dates as `DD.MM` in the editor. Example YAML configuration (dates use `MM-DD`):

```yaml
type: custom:frankys-seasonal-card
seasonal_calendar:
  enabled: true
  holidays:
    halloween: { enabled: true, start: "10-25", end: "10-31" }
    st_martin: { enabled: true, start: "11-08", end: "11-11" }
    nikolaus: { enabled: true, start: "12-01", end: "12-06" }
    christmas: { enabled: true, start: "12-07", end: "12-26" }
    silvester: { enabled: true, start: "12-27", end: "12-31" }
```

The calendar configured in the Home Assistant visual editor/YAML remains part of the dashboard configuration. **In-card edits are saved per browser** (localStorage), take effect immediately, and override those defaults in that browser. Configure each browser separately if you use multiple displays; the existing schedule, enable/sound buttons and manual choices are also browser-specific. A manual season selection takes precedence until the next local calendar date, when automatic selection resumes. On overlaps, priority is Halloween, St. Martin, St. Nicholas, Christmas, then New Year’s Eve. No automatic appearance is played outside an enabled holiday period.

## Credits and media licenses

Card source code: MIT, © 2026 Franky's Stuff. Original Christmas media and audio retain their applicable terms in `ASSET_LICENSE.md` and `THIRD_PARTY_LICENSES.md`. The Halloween model and original image were created by the author using Meshy and ChatGPT. The bundled sound effects are provided only for this creative project, not for standalone redistribution. Seasonal media rights are documented in `SEASONAL_ASSET_SOURCES.md`. **St. Martin and St. Nicholas sound provider: [Mirelo AI](https://mirelo.ai/)** (sound generated using Mirelo). Free-plan output is for non-commercial use, and Mirelo must be visibly credited when the audio is shared or published; see [Mirelo Terms of Service](https://mirelo.ai/terms), sections 2.1 and 7.5. Third-party Three.js code is MIT licensed: see `dist/vendor/THREE_LICENSE.txt`.

[Support Franky's Stuff](https://ko-fi.com/Frankys_Stuff) · [Issues and feedback](https://github.com/Franz1302/frankys-stuff-christmas-card/issues)
