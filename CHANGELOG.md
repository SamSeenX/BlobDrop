# Changelog

All notable changes to this project will be documented in this file.

## [1.23.3] - 2026-12-06
### Added & Changed
- Shake Ready & Rainbow Wild Popups: Extracted `spawnFlyOrb` into `src/ui/flyOrb.js` so **SHAKE READY!** flies into `#shakeBtn` when charged and **RAINBOW WILD!** flies into `#nextPreviewCircle` when spawned (`src/ui/statsModal.js`, `src/ui/busterUI.js`).
- Rebalanced Power-Ups & Rainbow Drops: Unlocked Rainbow Wildcards at `64` (`RAINBOW_MIN_TIER = 5`) with a `1%` spawn rate (`src/game/spawner.js`), and nerfed Cluster Buster (`src/game/shakeHelper.js`) to halve a tapped blob's tier (`÷2`) or pop a `2`/Rainbow cleanly.
- Game Over & AdMob Fixes: Centered `#overlayContent` via `overlay-modal` and removed `FEATURED` labels in `index.html`; fixed AdMob stuck `'failed'` slot recovery + `3.2s` house-promo fallback watchdog (`src/ui/monetizationService.js`, `src/ui/promoManager.js`) and added a `220ms` Game Over ad settle delay (`src/ui/uiManager.js`).
- Android Release Prep: Updated `android/app/build.gradle` to `versionName "1.23.3"` (`versionCode 4`, published to Google Play Closed Testing).

## [1.23.2] - 2026-12-04
### Fixed
- OS Color-Scheme Isolation & Pastel Polish: Added `color-scheme` locks in `index.html`, `src/styles/themePastel.css`, and `src/styles/themeDark.css` so device Dark/Light mode cannot override the selected app theme, plus Pastel Light Mode styling for `.stat-box`, `.shake-tooltip` (`src/styles/statsModal.css`), and `.buster-fly-label` (`src/styles/buster.css`).

## [1.23.1] - 2026-12-04
### Fixed
- Themed iOS PWA Install Modal: Updated `src/ui/pwaPrompt.js`, `src/styles/modal.css`, and `src/styles/themePastel.css` so the iOS install guide matches both Pastel Light Mode and Dark Mode with `.action-btn` contrast and frosted step cards.

## [1.23.0] - 2026-12-04
### Added
- Rainbow Wildcard Blob: Added `isRainbow` special balls (`src/game/rainbowDraw.js`, `src/game/physics.js`, `src/game/spawner.js`) at `8`-ball size with a spinning rainbow color wheel that merges with any blob (no tier cap) to double it (`0.5%` rare spawn rate).
- Cluster Buster Collectible Power-Up: Added Candy-Crush-style Cluster Busters (`src/ui/busterUI.js`, `src/styles/buster.css`, `src/game/shakeHelper.js`) starting at `0` on each new game, earned on `7x` combos or a `20%` chance on `1024+` milestones with a deferred center-screen `+1 BUSTER` fly-to-collection animation. Tapping `#busterBtn` enters Target Mode so players can tap any blob to blast it.
- Pie-Fill Board Shake Power-Up: Added `#shakeBtn` in `.status-bar` (`src/ui/statsModal.js`, `src/game/shakeHelper.js`, `src/styles/status.css`) that fills `2%` to `10%` per merge via a circular SVG pie wedge, with a first-time ready tooltip. When charged, tapping it jolts stuck blobs with real physics impulses, shakes the jar, plays a rumble sound, and resets to 0%.
- Ascending Combo Pitch & Big-Merge Shake: Updated `src/audio/sound.js` so rapid chain merges climb an ascending musical scale, paired with a crisp micro-shake on `512+` merges.
- Silent Daily Streak & Trophy Case Modal: Added `src/core/playerStats.js`, `src/ui/statsModal.js`, and `src/styles/statsModal.css` to track Daily Streak (shown as a non-intrusive `🔥` pill in the header with zero popups), Games Played, Total Merges, 4096 Wins, unlocked Milestones (`1024`–`8192`), and unlocked Card Rarities (`BRONZE`–`MYTHIC`) when tapping the Best score card.
- iOS PWA Install Guide: Updated `src/ui/pwaPrompt.js` and `src/styles/modal.css` to unhide `#installPwaBtn` on iOS web browsers and open a 2-step **Share -> Add to Home Screen** guide modal without altering Android or Desktop `beforeinstallprompt` behavior.

### Fixed & Improved
- Shared Modal Ad Caching: Unified AdMob native modal ads in `src/ui/monetizationService.js` under `SHARED_MODAL_SLOT` with `detachAll()` and `slotFailed` reload recovery for instant display after the first modal load.
- GA4 Milestone Event Fix: Updated `src/core/analytics.js` so `milestone_unlocked` reads `currentTier || tier` reliably.
- Android Release Prep: Bumped `android/app/build.gradle` to `versionCode 3` (`1.23.0`) and trimmed `src/game/engine.js` to 199 lines.

## [1.22.6] - 2026-12-02
### Added
- Share Card Loading Spinner: Added an instant `.share-spinner` indicator (`CREATING...`) and double-tap lock on `#gameOverShareBtn`, `#milestoneShareBtn`, and `#highScoreShareBtn` while the collector card renders and opens the share sheet.
- Merge Modal Settle Delay: Added a `180ms` settle delay in `src/game/engine.js` (`scheduleModal`) before pausing for Milestone or New High Score modals, allowing merge squash/wobbles to finish while keeping `+pts` floating scores and burst particles visible in Share Card snapshots.

## [1.22.5] - 2026-12-02
### Fixed & Added
- Collector Share Cards & Native Share: Added `src/ui/shareCard.js` to render theme-adaptive (Dark & Pastel) `720 x 1280` collector cards with full-width `2:3` live board snapshots (cleanly excluding trajectory and danger lines), dynamic rarity badges (`BRONZE` to `MYTHIC`), `SCORE`, `BEST RECORD`, `MAX BLOB`, and bottom-center watermark (`BLOBDROP: 4096 • blob.samseen.dev`). Wired to `4096`, `8192`, and Game Over modals using `@capacitor/share` + `@capacitor/filesystem` on native Android and Web Share / PNG download fallback on web.
- Smart In-App Review Prompt: Added `src/core/reviewManager.js` (`@capacitor-community/in-app-review`) gated to native Android after at least 3 completed games, triggered only on positive moments (512+ milestone or New High Score >= 500) with a 14-day cooldown.
- Direct GA4 Tracking (`G-VX59JGH21Q`): Replaced GTM container loading in `index.html` with direct `gtag.js` (`G-VX59JGH21Q`) across Android Play Store APK (`android_apk`), PWA (`pwa`), and Web (`web`), eliminating the native Capacitor block and zero-GTM-tag gap.
- Behavioral & Channel Analytics: Added `src/core/analytics.js` to dispatch `app_platform`, `device_os`, virtual UTM `page_location` tags, and gameplay events (`app_session_start`, `game_start`, `game_over`, `milestone_unlocked`, `new_high_score`, `theme_toggle`, `play_banner_click`) directly via `gtag('event', ...)`.


## [1.22.4] - 2026-12-01
### Added
- R8 Minification & Embedded Deobfuscation: Enabled `minifyEnabled true` and `shrinkResources true` in `android/app/build.gradle` with Capacitor, WebView, and AdMob keep rules in `android/app/proguard-rules.pro`. Verified `BUNDLE-METADATA/com.android.tools.build.obfuscation/proguard.map` is embedded in `app-release.aab` (shrinking bundle size from 7.0M to 6.1M and eliminating Play Console deobfuscation warnings).


## [1.22.3] - 2026-12-01
### Added
- Privacy Policy & Release Signing Setup: Added `public/privacy.html` (live at `https://blob.samseen.dev/privacy.html`), configured gitignored upload keystore signing in `android/app/build.gradle` (`versionCode 1`, `versionName "1.22.2"`), and created `docs/PLAY_STORE_PUBLISHING_GUIDE.md` with complete Play Console submission instructions and copy-paste metadata.


## [1.22.2] - 2026-12-01
### Added
- Start & Resume Session Ads: Updated `src/ui/startOverlay.js` and `src/main.js` so `#gameOverPromo` is populated on both Start and Resume Session overlays (serving AdMob native ads on native Android and house ads on web/PWA).
- High-Contrast Play Store Banner: Upgraded `src/styles/playStoreBanner.css` and `index.html` with the official `/icon-192.png` app icon, high-contrast dark/berry gradient cards, benefit-focused copy, and an animated `INSTALL` CTA pill.


## [1.22.1] - 2026-12-01
### Added
- Android Web & PWA Play Store Banner: Added `src/ui/playStoreBanner.js` and `src/styles/playStoreBanner.css` to display a compact, dismissible "Get BlobDrop Full App" Google Play banner exclusively to Android users on mobile browsers and installed PWAs. Excluded native Play Store installs (`Capacitor.isNativePlatform()`), iOS devices, and desktop browsers.

### Fixed
- Always Prompt on Restart: Removed the empty-board early return in `src/game/engine.js` (`handleReset`) so pressing the restart button always displays the "RESTART GAME?" confirmation modal with CANCEL/RESTART actions and the in-modal native ad.
- Production-Only Ad IDs: Removed the unused `TEST_NATIVE_ID` constant from `src/ui/monetizationService.js` so only the production AdMob unit ID remains in the codebase.


## [1.22.0] - 2026-11-30
### Added
- Production AdMob Integration: Configured real AdMob Application ID (`ca-app-pub-1715219312791477~1321158125`) in `AndroidManifest.xml` and Native Ad Unit ID (`ca-app-pub-1715219312791477/8133978489`) in `src/ui/monetizationService.js`. Verified live on Android Pixel 6 Pro with Google native ad validator passing cleanly.
- Dedicated Game Pause Modal: Added `#pauseOverlay` with pause badge, title, description, and an in-modal native ad slot in `index.html` and `src/ui/pauseModal.js`, allowing players to take a breather with their score and board safely held.
- In-Modal Native Ads on Pause and Restart: Integrated non-intrusive AdMob native small template ads into both `#pausePromoPlaceholder` and `#resetPromoPlaceholder` with pre-caching and automatic backoff retry.
- 0% House Ads on Android: Configured native builds to serve 100% AdMob native ads, falling back to house cross-promos only after 3 consecutive load failures.

### Fixed
- Modal Conflict & Ghost Toggling: Fixed a bug where `engine.handleReset()` called `this.pause()`, which emitted `game:paused` and opened the Pause modal on top of the Restart Confirmation modal. Decoupled internal engine physics pause from user-facing pause menus by emitting `menu:pause:open` exclusively on explicit user pause actions.
- Touch Event Bleeding: Removed redundant `pointerup` and `touchend` listeners from modal action buttons, preventing ghost taps and rapid toggling between menus on mobile touchscreens.
- Subpixel Native Ad Geometry & Overlap Prevention: Increased `.promo-placeholder` height from 128px to 165px in `src/styles/overlay.css` and added `headlineFontSize: 13` and `callToActionFontSize: 12` in `src/ui/monetizationService.js`. Completely eliminated native Android view overflow, ensuring over 200px of clean vertical breathing room above CANCEL and RESTART action buttons.
- Dynamic Import Chunking: Replaced dynamic `promoManager` import in `src/main.js` with static imports to resolve Vite build chunk warnings.


## [1.21.0] - 2026-11-30
### Added
- In-Modal Native AdMob & Hybrid Monetization: Refactored `src/ui/monetizationService.js` and `src/ui/promoManager.js` to serve non-intrusive native ads directly inside modal slots, completely eliminating intrusive full-screen interstitials and sticky banners during gameplay.
- 90/10 Hybrid Waterfall with House Ad Fallback: On Android native builds, serves 90% AdMob native ads and 10% house ads, automatically falling back to house ads if AdMob returns no-fill or is offline. PWA web builds serve 100% house ads to adhere to AdMob web compliance.
- 120px Modal Ad Slot Sizing: Updated `.promo-placeholder` in `src/styles/overlay.css` to 120px min-height to comply with AdMob `NativeAdTemplate.Small` constraints while maintaining generous padding for house ads.
- Android APK Verified Compilation: Built and verified `app-debug.apk` (9.6MB) cleanly with Gradle in under 3 minutes.


## [1.20.10] - 2026-11-30
### Fixed
- Footer Tip Inline Flow: Removed flexbox from `.footer-tip` in `src/styles/canvas.css`, eliminating disjointed flex columns that broke "Pro-Tip:" across multiple lines. Restored natural centered text flow so emojis, tags, and guidance sentences render seamlessly as a single continuous line.


## [1.20.9] - 2026-11-30
### Added
- Rotating Gameplay Tips: Introduced `src/ui/tipRotator.js` to cycle helpful instructions in the footer every 12 seconds with a smooth 220ms fade transition. The rotating tip pool guides players on theme toggling (🌸/⚡), trajectory drag aiming and wall ricochets, the Next blob preview pill, tactile haptics and sound, merge chain score multipliers, and board reset protection.
- Stable Footer Transition Ergonomics: In `src/styles/canvas.css`, established a stable minimum height and subtle vertical translation on `.footer-tip.tip-fading` to prevent layout shifts during gameplay.


## [1.20.8] - 2026-11-30
### Fixed
- High Score Celebration Number Contrast: Resolved the white-on-white invisible text bug in the "NEW RECORD" score box on the High Score modal. In `src/styles/themePastel.css`, styled `.highscore-score-val` with rich vibrant violet (`#7c3aed`) and `.highscore-score-label` with crisp berry pink (`#be185d`), ensuring the shattered record score is clearly visible against white cards.


## [1.20.7] - 2026-11-30
### Fixed
- Modal Element Width Alignment: Harmonized all overlay interactive elements (`.action-btn`, `.promo-slot-wrap`, `.milestone-dare-box`, `.highscore-score-box`, and `.confirm-actions`) to a uniform 280px width across Game Over, Milestone, and High Score screens, eliminating 25px inset misalignments.
- Victory Modal Pastel Contrast & Styling: Eliminated the dark slate navy container leak in pastel mode by introducing theme-adaptive styling in `src/styles/victoryModal.css`. Added high-contrast text styling for `.dare-question` on white cards, replacing unreadable white-on-white text with rich contrasting colors.
- Pastel Theme Selector Corrections: Fixed `.cross-promo-tagline` selector in `src/styles/themePastel.css` (previously pointing to non-existent `.cross-promo-desc`), and added light pastel theme styling for `.cancel-btn` and `.confirm-title` in reset confirmation dialogs.
- Modular Victory Stylesheet: Extracted 4096 / 8192 victory flare animations into `src/styles/victoryModal.css`, reducing `modal.css` to 139 lines and keeping all CSS files strictly under the 180-line ceiling.


## [1.20.6] - 2026-11-28
### Changed
- Expanded Tonal Range for Ball Collisions: Lowered the fundamental collision frequency for smallest balls from 860 Hz down to 520 Hz with a mellowed 2.15 overtone ratio in `src/audio/sound.js`, eliminating shrill piercing tones while keeping a crisp ceramic clack.
- Deep Mass-Responsive Thuds: Removed the 220 Hz low clamp, allowing massive balls (tiers 256 through 4096+) to plunge down to 90-95 Hz with Fletcher-Munson bass gain compensation and extended resonance decay, providing distinct weighty wooden thuds for large blobs.

## [1.20.5] - 2026-11-28
### Fixed
- 4px Contact Zone Hysteresis Dampening: Eliminated persistent phantom ticking caused by iterative solver sub-pixel jitter in resting ball piles. In `src/game/physics.js`, balls within a `minDist + 4.0 * scale` proximity zone maintain continuous active contact state, making re-triggering physically impossible until balls fully separate by more than 4 pixels.
- Zero-Delay Direct Hits with Sliding Silence: Ball collisions only fire when transitioning from a separated state (> 4px gap) with direct normal impact velocity, keeping tangential sliding completely silent.

## [1.20.4] - 2026-11-28
### Added
- Pre-Merge Physical Impact Clack: In `src/game/physics.js` `detectMerges()`, added an immediate tactile contact sound on the exact frame two matching balls first touch, giving physical impact feedback before the suction animation and pop.
- Snappier Merge Transition: Shortened merge animation duration from 18 frames (300ms) to 12 frames (200ms) in `src/game/ball.js`, tightening the delay between initial contact and the pop shockwave.
- Ultra-Low Latency Collision Threshold: Reduced contact velocity threshold in `src/game/physics.js` to `0.45 * scale` and lowered debounce cooldown to 45ms, eliminating perceived audio lag on initial physical hits.

## [1.20.3] - 2026-11-28
### Fixed
- Distance-Based Contact Pair Tracking: Resolved continuous phantom ticking in settled ball piles by implementing inter-frame contact tracking (`prevTouching` / `currentTouching`) on `Ball` instances. Re-contact sounds strictly require balls to transition from separated ($d > r_1 + r_2$) to colliding, permanently muting resting and micro-vibrating balls.
- Direct Impact vs Slide Differentiation: Isolated contact acoustics strictly to normal closing velocities (`-velAlongNormal > 0.9 * scale`), ensuring balls sliding or rolling across adjacent surfaces remain completely silent while direct physical impacts play with instantaneous frame-zero timing.

## [1.20.2] - 2026-11-28
### Changed
- Authentic Ceramic & Wood Inharmonic Modal Acoustics: Replaced electronic synthetic sweeps with a two-oscillator modal resonance model ($f_0$ fundamental body plus $2.76 f_0$ ceramic surface snap) in `src/audio/sound.js`, delivering genuine physical ceramic/wood impact clacks without synthetic artifacting.
- Zero-Delay Audio Synchronization: Configured `latencyHint: 'interactive'` on AudioContext, pre-warmed audio on first user touch in `src/main.js`, and tuned solver impact detection threshold in `src/game/physics.js` to `0.8 * scale` so contact audio fires instantaneously on the exact frame of visual collision.
- Slimmer, Refined Anime Ball Outlines: Decreased cel-ink outline thickness in `src/game/animeSprite.js` from `0.075r` down to `Math.max(1.2, Math.min(3.2, r * 0.042))` and streamlined sticker text outlines, eliminating heavy, clunky borders across mobile devices.

## [1.20.1] - 2026-11-28
### Changed
- Mass-Responsive Collision Acoustics: Scaled ball collision audio dynamically to the combined tier mass of colliding pairs in `src/audio/sound.js` and `src/game/physics.js`. Small blobs produce crisp, high-frequency marble taps (up to 740 Hz), while massive blobs produce deep, heavy wooden knocks (down to 160 Hz).
- De-muddied Impact Transient: Switched bounce waveform to clean harmonic triangle oscillators with a fast 6ms transient pitch snap (`freq * 1.35` -> `freq`), eliminating low-end muddiness and muddy bass rumble.

## [1.20.0] - 2026-11-28
### Added
- Snappy Bubble Pop Merge Sound: Synthesized a crisp, organic bubble burst sound in `src/audio/sound.js` using a rapid 25ms upward chirp from 420 Hz to 1350 Hz with 75ms exponential gain decay, perfectly matching the visual popping shockwave.
- Velocity-Damped Ball Collision Tap: Added subtle tactile collision sounds when balls strike each other with significant closing speed (> 1.8 px/frame), ignoring resting contacts. Includes an 80ms global debounce to prevent machine-gun audio clutter during cluster collapses.
- Non-Intrusive Haptic Isolation: Explicitly silenced vibration motors on standard ball bounces in `src/audio/haptics.js`, preserving haptic fidelity strictly for deliberate user drops and merges.

## [1.19.1] - 2026-11-24
### Fixed
- Modal & Overlay Title Contrast: Added bold anime text strokes (`-webkit-text-stroke: 1.25px #831843`) with `paint-order: stroke fill` and warm ambient drop shadows to `.overlay-title`, `.milestone-title`, and `.milestone-current` in the cozy pastel theme, resolving low contrast on light backgrounds.
- Action Button Text Readability: Added subtle text shadow to `.action-btn` to make white text razor sharp against the pastel gradient.
- High-Contrast Subtitle Text: Styled `.overlay-sub` with rich berry color (`#831843`) and bold weight (`600`) for effortless readability.

## [1.19.0] - 2026-11-24
### Added
- Explicit Resume or New Game Choice on Launch: Players resuming the app or refreshing the browser with an active game in progress are presented with a clear start choice overlay featuring a prominent "RESUME (<score>) 🚀" button alongside a secondary "NEW GAME" button instead of silently auto-launching into physics.
- Dedicated Start Overlay Controller: Created `src/ui/startOverlay.js` to inspect saved game snapshots via `hasSavedGame()`, display the previous score, toggle action button states, and cleanly route user selections.
- Tutorial Demo Collision Guard: Added safety check in `TutorialController.startDemo()` to prevent phantom tutorial demonstration drops from replaying over restored active boards.
- Responsive Dual Action Button Styling: Styled `.overlay-actions`, `.action-btn.resume-btn`, and `.action-btn.secondary-btn` across both pastel and dark themes while maintaining compliance with the strict 180-line modular limit.

## [1.18.2] - 2026-11-23
### Fixed
- Realistic Shiny Gloss Balls in Dark Theme: Restored the clean, smooth 3D spherical gradient with soft specular gloss and clean dark typography in `src/game/spriteCache.js` for the dark theme, removing the harsh black outer rim and stroke.
- Preserved Anime Cel-Shading for Pastel Theme: Maintained authentic chibi anime cel-shaded balls, blush marks, and sticker outlines strictly in the cozy pastel anime theme.

## [1.18.1] - 2026-11-23
### Changed
- Service Worker Cache Version Bump: Bumped `CACHE_NAME` in `public/sw.js` to `blobdrop-v1.18.0` to trigger immediate background cache invalidation and prefetch the new pastel anime PWA icons and web manifest across all user devices.
- Returning Player Theme Migration: Streamlined `storage.getTheme()` so legacy `'default'` sessions automatically upgrade to the new cozy pastel anime theme, preserving `'dark'` strictly for players who deliberately selected it.

## [1.18.0] - 2026-11-23
### Changed
- Cozy Pastel Anime App Icons: Redesigned `public/icon.svg`, `public/icon-512.png`, `public/icon-192.png`, and `public/apple-touch-icon.png` to feature a strawberry cream squircle, cute pastel ambient sparkles, a hero anime chibi 4096 blob with cel shadows and blush cheeks, and a white card bottom pill.
- Native Android Adaptive Launcher Suite: Re-rendered all Android launcher density assets (mdpi through xxxhdpi) including `ic_launcher.png`, `ic_launcher_round.png`, and safe-zone centered `ic_launcher_foreground.png` with `@color/ic_launcher_background` updated to `#fff0f3`.
- Web App Manifest Sync: Updated `background_color` and `theme_color` in `public/manifest.webmanifest` to `#fff0f3` for seamless PWA loading.

## [1.17.0] - 2026-11-23
### Changed
- Cozy Pastel Anime as Primary Default Theme: Configured `storage.getTheme()` and `index.html` to load the cozy pastel anime theme by default on startup, with the header toggle icon displaying `🌙` to easily switch to midnight dark.
- High-Flair Cyberpunk Neon Dark Theme: Rebuilt the dark mode in `src/styles/themeDark.css` featuring deep space dual-vignette backgrounds, luminous cyan playfield border glows with inner crimson warmth, frosted cyber glass scoreboards with neon drop shadows, and electric laser danger lines.
- Enhanced Cyber Neon Ball Sprites: Upgraded `src/game/spriteCache.js` for dark theme to render 3D spherical neon orbs with laser rim rings, intense outer aura halos, dual specular gleams, and white numbers framed by deep dark contour strokes.
- Modular Theme Stylesheet Split: Proactively partitioned theme styles into `src/styles/themePastel.css` and `src/styles/themeDark.css` united under `src/styles/themes.css` to respect the 180-line modular rule.

## [1.16.1] - 2026-11-23
### Changed
- Streamlined Game Header: Removed redundant "Balanced Jelly Physics" subtitle text from `index.html` and stylesheets, letting the main title breathe and cleanly aligning with scoreboard cards.
- High-Contrast Score Readability: Replaced washed-out yellow score text with vivid high-contrast tones (deep crimson rose for Score, royal violet for Best) backed by crisp text-shadows and subtle drop shadows across both pastel and dark themes.
- Pastel Anime Onboarding Elements: Restyled `#phantomBadge` toast and `#phantomHand` SVG to render as a white anime chibi hand with soft pink outlines, glowing pink contact ripple, and white-card toast pill with dark plum text.
- Theme-Adaptive Floating Scores & Grid: In-game `+N` floaters and canvas grid lines dynamically adapt between dark plum outlines on sakura pink in pastel mode and dark slate outlines on golden amber in default mode.

## [1.16.0] - 2026-11-23
### Added
- Anime Cel-Shaded Chibi Ball Rendering: Built `src/game/animeSprite.js` replacing 3D glossy gradients with authentic anime cel-shading when the pastel anime theme is active.
- Two-Tone Cel Shadows & Ink Outlines: Features crisp clipped crescent shadow bands, dark plum cel strokes, soft pink chibi blush marks, and dual anime eye/bubble gleam speculars.
- Fredoka Sticker Typography: Numbers render in soft rounded Fredoka with crisp white sticker borders and dark plum text.
- Theme-Aware Sprite Caching: `spriteCache.js` keys sprites by theme (`anime` vs `gloss`), preserving the glossy neon look in default mode and instant anime rendering in pastel mode.

## [1.15.0] - 2026-11-23
### Added
- Cozy Pastel Anime Theme: Created `src/config/tierThemes.js`, `src/core/themeManager.js`, `src/ui/themeToggle.js`, and `src/styles/themes.css` introducing a soft, aesthetic pastel color scheme inspired by cozy anime visuals.
- In-Place Theme Palette Swapping: Seamlessly swaps tier colors and glows between default neon and pastel palettes (Sakura Pink, Peach Custard, Butter Mochi, Matcha Milk, Boba Sky, Lavender Dream, Taro, etc.) without mutating object references or disrupting in-flight physics.
- Dynamic Sprite Cache Purge: Flushes pre-rendered ball canvas sprites via `spriteCache.clear()` and emits `theme:changed` and `next:update` events for instantaneous visual re-rendering.
- Header Theme Toggle Button: Added `#themeToggleBtn` (`🌸` / `⚡`) in the header actions bar with multi-touch event bindings (`pointerup`, `touchend`, `click`) and local storage persistence.
- Pastel Modal & HUD Overrides: Styled overlays, high-score celebration screens, milestone dared cards, score counters, and combo banners to seamlessly match the cozy pastel anime aesthetic.

## [1.14.1] - 2026-11-23
### Fixed
- High Score Modal Duplicate Triggering: Relocated record-break evaluation into `Engine.handleMerge()`, tracking `sessionStartBest` and strictly latching `hasCelebratedBest = true` on the engine state so the celebration fires exactly once per round.
- Enhanced High Score Modal Padding & Breathing Room: Upgraded `.highscore-modal` padding in `src/styles/highscore.css` to `28px 18px 24px` with expanded vertical spacing around the crown icon and record box.
- Featured Promo Slot in High Score Modal: Integrated `.promo-slot-wrap` and populated rotating cross-promo cards (EloRun & ZenCash) between the high score display and the "KEEP GOING 🚀" button with multi-touch event bindings.

## [1.14.0] - 2026-11-23
### Added
- New High Score Celebration Screen: Created `#highScoreOverlay`, `src/ui/highScoreModal.js`, and `src/styles/highscore.css` to celebrate the instant a player shatters their previous record during an active run.
- Single-Trigger Record Detection: Evaluates in `src/ui/uiManager.js` against the session start record (`sessionRecord > 0`), firing celebratory fireworks, confetti bursts, golden crown animations, and victory fanfare exactly once per run.
- Seamless Resume Protocol: Pauses game physics cleanly and provides a prominent "KEEP GOING 🚀" button that dismisses the celebration and resumes gameplay without disrupting board state.

## [1.13.0] - 2026-11-23
### Added
- Retro Nintendo Floating Score Popups: Built `FloatingScore` particle class in `src/game/particle.js` that emits bold arcade "+N" point values right from the merge epicenter with dark outlines, decelerating upward float, and gentle fade-out.
- Centered In-Playfield Combo Banner: Relocated `#comboBadge` from top status header into `#canvasWrapper` with `pointer-events: none` and dynamic `combo-pop` keyframe animations, giving high-visibility multiplier feedback (`🔥 COMBO x2`, `x3`) right in the active playfield.

## [1.12.2] - 2026-11-23
### Added
- Organic Multi-Drop Demonstration & Adaptive Aim Solver: Upgraded `src/game/tutorial.js` and extracted `src/game/tutorialActions.js` to shoot an organic sequence of 6 to 10 blobs using whatever blobs the game engine naturally provides.
- Distinct Tap vs Drag Demonstrations: Visually differentiates instantaneous single-tap drops from controlled tap-and-hold drag aiming where the phantom hand and trajectory line visibly sweep across angles before release.
- Dynamic Merge Detection: Intelligently detects matching tiers present on the board and prioritizes aimed merge shots, while alternating wall ricochets and lane balances when waiting for matches.

## [1.12.1] - 2026-11-23
### Fixed
- Client-Side AdBlocker Startup Crash: Replaced static promotional imports in `src/main.js` with an asynchronous dynamic loader wrapped in error handling, preventing browser adblocker extensions from halting game engine initialization with `ERR_BLOCKED_BY_CLIENT`.
- Renamed Ad-Related Modules & Selectors: Renamed `adManager.js` to `promoManager.js`, `houseAds.js` to `crossPromo.js`, `admobService.js` to `monetizationService.js`, and `src/styles/ad.css` to `src/styles/promo.css`. Neutralized DOM classes and IDs to `.promo-*` to prevent cosmetic adblock filtering.

## [1.12.0] - 2026-11-23
### Added
- Interactive Phantom Hand Demonstration: Created `src/game/tutorial.js` and `src/styles/tutorial.css` delivering a sleek, minimalist SVG pointer hand that executes an interactive 5-drop demonstration upon fresh starts.
- Multiple Trajectory & Mechanic Showcase: Demonstrates direct downward shots, high-angle wall ricochets off both left and right walls, and an intentional same-tier collision illustrating the core 2+2=4 blob merge with particle sparkles and combo chime.
- Instant Zero-Latency Touch Takeover: Wrapped user input listeners (`pointerdown`, `touchstart`) to immediately abort the demonstration sequence, dismiss the phantom hand, and grant players 100% responsive control without any delay or frozen state.

## [1.11.1] - 2026-11-16
### Fixed
- Confetti & Fireworks Viewport Detection: Fixed zero-dimension calculation in `src/ui/confetti.js` by unhiding modal overlay before sizing canvas and adding robust dimension fallbacks with `getBoundingClientRect()`.
- Elevated Particle Layer & Multi-Emitter Celebration: Elevated confetti canvas to `z-index: 10` with click-through pointer events, added dual-cannon fluttering ribbons with 35 radiating center firework sparks, and applied a gleaming golden card border with radial aura in `src/styles/modal.css`.

## [1.11.0] - 2026-11-16
### Added
- 4096 & 8192 Victory Confetti Engine: Built zero-dependency `src/ui/confetti.js` with hardware-accelerated 2D canvas particle physics running at 60 FPS without memory leaks or main thread lag.
- Celebratory Golden Card Flare & Typography: Enhanced `src/styles/modal.css` with shimmering gradient victory text, bouncing trophy badge, and glowing radial halo for 4096 and 8192 milestones.
- Triumphant Victory Fanfare: Added 6-note sine victory fanfare in `src/audio/sound.js` to distinguish climactic milestone unlocks from ordinary progress popups.

## [1.10.1] - 2026-11-13
### Fixed
- Play Store House Ad metadata & authentic branding: Fetched official Google Play Store metadata and high-resolution icons for EloRun ("EloRun: Master Chess Puzzles", tactical chess puzzle engine with 112K+ puzzles) and FinTrack ("ZenCash | Master your Money", minimalist financial intelligence and wealth tracker). Bundled offline-cached WebP icons in `public/assets/ads/` and updated `src/ui/houseAds.js`.

## [1.10.0] - 2026-11-13
### Added
- Custom in-game confirmation modal: Built `#confirmResetOverlay` and decoupled `src/ui/confirmModal.js` to replace ugly system-level `window.confirm` dialogs with theme-matched frosted glass styling, smooth animations, and Cancel/Restart buttons with native haptic feedback.
- Universal house ad rotator for EloRun and FinTrack: Updated `src/ui/houseAds.js` with rotating promotional banners for EloRun and FinTrack, enabled across both web and native Android platforms via `src/ui/adManager.js` until AdMob is deployed.

## [1.9.1] - 2026-11-13
### Fixed
- Web Service Worker Network-First HTML delivery: Upgraded `public/sw.js` cache name to `blobdrop-v1.9.0` and converted navigation and HTML fetch requests to network-first with offline cache fallback, ensuring web users receive live HTML and UI updates immediately upon deployment rather than serving stale cache-first HTML.

## [1.9.0] - 2026-11-13
### Added
- New Game and Restart button: Added a circular reset button (`🔄`) to the top action bar with state check confirmation (`window.confirm`) to restart boards cleanly without forcing artificial game over states.
- Sleek icon-only action group: Removed text labels ("Install", "Pause", "Sound") from header action buttons, transitioning to modern 44px circular pills with centered iconography and full mobile touch targets.

## [1.8.2] - 2026-11-13
### Fixed
- Native Android Service Worker caching conflict: Guarded Service Worker registration strictly to non-native web browsers and unregister any stale service workers or caches on Capacitor Android builds, preventing stale index.html files from referencing deleted JavaScript bundle hashes.

## [1.8.1] - 2026-11-12
### Fixed
- Android Play Now touch responsiveness: Bound dual `pointerup`, `touchend`, and `click` listeners with debouncing on the primary action button to eliminate synthetic click drops and touch latency on Android WebViews.
- Canvas touch obstruction: Applied `display: none` (`.hidden`) to `#gameOverlay` on game start so invisible overlay elements with backdrop-filter no longer trap touch events intended for the game canvas.
- Modular milestone architecture: Extracted milestone modal logic into `src/ui/milestoneModal.js` to keep `uiManager.js` under 150 lines in accordance with the 180-line target.
- Initialization sequence: Initialized `uiManager` before `engine` so game state restoration events are immediately captured by UI listeners.

## [1.8.0] - 2026-11-12
### Added
- Native Android launcher adaptive icons: Exported pixel-perfect launcher PNGs across all density buckets (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi) from the 512x512 master icon with a custom `#020617` background color and 72% safe-zone foreground padding matching system adaptive squircle and circle shapes.
- Dual-tier haptic feedback system: Created `src/audio/haptics.js` using `@capacitor/haptics` on Android with automatic fallback to web `navigator.vibrate`, bringing crisp physical vibrations to blob drops, merges, milestone celebrations, and game over sequences.
- Android vibration permissions: Added `android.permission.VIBRATE` to `AndroidManifest.xml` and synced `@capacitor/haptics` plugin into native Gradle workspace.

## [1.7.0] - 2026-11-12
### Added
- Unified Capacitor Android project: Integrated `@capacitor/core`, `@capacitor/android`, and `@capacitor-community/admob` into the root repository, allowing single-command synchronization from web build into native Android.
- Smart dual-mode ad system: On native Android, AdMob initializes with banner and interstitial ads on milestones/game over; on Web/PWA, an automated House Ad Rotator promotes SamSeen's EloRun game with direct Play Store click-throughs.
- Local Android build pipeline: Configured Gradle with memory caps and SDK 36 compliance, compiling both debug APK (`app-debug.apk`, 8.8MB) and release App Bundle (`app-release.aab`, 6.8MB) locally.
- Modular ad architecture: Split into `houseAds.js`, `admobService.js`, and `adManager.js` with all source files strictly under 180 lines.

## [1.6.1] - 2026-11-11
### Fixed
- Cloudflare Pages EBADPLATFORM build error: Removed accidental top-level `@rollup/rollup-linux-arm64-gnu` dependency from `package.json` and regenerated clean cross-platform `package-lock.json`, restoring compatibility with Cloudflare's Linux x64 CI/CD environment.

## [1.6.0] - 2026-11-11
### Added
- Browser state persistence: Serializes live board blobs, score, combos, and upcoming tiers to `localStorage` across drops, merges, and tab switches, seamlessly restoring games on page refresh.
- Top-bar Pause/Resume toggle button: Added interactive `#pauseBtn` in `.status-actions` right next to the Sound button, freezing the game loop and physics cleanly.
- Celebratory milestone fanfare: Synthesized a bright 4-note ascending Web Audio fanfare (C5-E5-G5-C6 harmonic chime with sparkle shimmer) triggered when milestone and win modals open.
- Dedicated `stateStorage.js` submodule to handle state serialization while keeping `engine.js` under 180 lines.

## [1.5.5] - 2026-11-11
### Added
- Standard PWA raster PNG icons: Generated 192x192 and 512x512 maskable PNG icons along with 180x180 `apple-touch-icon.png` from `icon.svg` to satisfy Chromium mobile installability criteria.
- In-app install button & prompt handler: `src/ui/pwaPrompt.js` captures `beforeinstallprompt`, prevents default mini-infobar suppression, and presents an interactive "📲 Install" status pill that triggers native installation.
- Safari iOS Web App compatibility: Linked dedicated 180x180 PNG apple-touch-icon ensuring clear home screen rendering.
- Cache manifest update: Bumped service worker cache to `blobdrop-v1.5.4` caching all raster icons for offline resilience.
