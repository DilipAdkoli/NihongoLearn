# NihongoLearn — AI development handoff

**Last updated:** 2026-12-18 (Asia/Kolkata)
**Repository:** DilipAdkoli/NihongoLearn
**Work branch:** `codex/nihongolearn`
**Release branch:** `main` · check the production deployment against the commit before reporting a release

## Large answer histories for browser learners (December 18)

- Verified b0a1bc1 on the protected preview and production main at nihongolearn-pi.vercel.app. Both GitHub jobs passed. The public guide, reference, notices, studio bundle and worker matched the tested export 9115b0ffae1d8fb926ba. The three LibriVox books served audio ranges in samples from the beginning, middle and end.
- An isolated Chromium volume test ran out of localStorage after 23,938 of 33,100 exercise responses. New attempts now use IndexedDB on supporting browsers. Existing answers stay intact in localStorage, cross-tab changes use a small notification, and backup merges batch inserts. Updated src/browserHistory.ts, src/storage.web.ts, src/study.tsx, README, scripts/check-web.mjs and scripts/browser/history.mjs. The original native path is unchanged.
- npm ci with this lockfile, typecheck, 148 unit tests, format check, web export and all 32 Chromium journeys passed. The new history journey imports a synthetic answer for every exercise, preserves a legacy answer, checks another tab, reloads, exports 33,100 distinct answers, saves one more attempt and verifies the score on reload. This stress test uses offline browser backup. Cloud record limits and private browsing quotas remain separate. Device storage can still be cleared. Keep backups.
- Next verify the new production hash and core files. Continue human review of advanced items and spoken Japanese. The learner approved tested releases within this session and no recurring work.

## Standalone Japanese guide and extended practice (December 18)

- Added a homepage and Tools entry at /studio?tool=guide. There are 24 first lessons, six beginner chapters and 654 mixed N5–N1 chapters covering 526 grammar patterns with 1,526 examples, 7,811 word entries and 2,383 kanji. Guide lessons include searchable worked examples, optional ruby, speech, typed reading, saving to decks, and 40 new reading and listening texts with 80 comprehension questions. The optional player links to 173 chapters by ekzemplaro on LibriVox. Only the player and external texts need a connection after the core download, subject to device voice availability.
- Extended JLPT practice to 500 questions including quick checks and two 42-question forms for each band. Integrated attempt history with review, skill reports and offline inventory. The guide also has 12,615 sentence listening prompts and 9,661 generated typed gaps in this build. These reuse vocabulary examples and may overlap the separate course. The starting band, ruby preference and audiobook chapter stay on device. Answers use the shared progress store.
- Primary files are src/studio/{Guide,GuideLesson,guide,essentials,passages,Classics,examSets,examScoring,Exams,Revision,retryItems,insights}, catalog and navigation, offline files, scripts/{build-guide,build-papers,prepare-reference}, the pinned OpenJLPT dev dependency, README, scripts/browser/guide.mjs and tests/{guide,exams}. OpenJLPT and derived data use CC BY-SA 4.0 with upstream notices in /reference/openjlpt.txt. Keep the released exam IDs and choices stable. Do not regenerate fixed sets without checking backup compatibility.
- npm ci, typecheck, 148 unit tests, format and web export passed. All 31 Chromium journeys passed, including guide progress on reload, typed alternative readings, transcript hiding, exam save and resume, offline N1 grammar and the full dark catalog. Checked mobile screenshots, verified 9,661 unique gap IDs reconstruct their original Japanese lines, and sampled a valid HTTP 206 MP3 response for each book. No native-speaker, physical-device or all-chapter playback review. Levels and scoring are unofficial. Word segmentation, multiple possible readings, generated answer choices and synthesized pronunciation need ongoing review.
- Prior acaa4bc reached main and production with hosted vault and room checks using temporary records. The user authorized release of tested changes and requested this session only. Next verify this revision on Vercel and main, then prioritize expert review of advanced examples and more recorded everyday listening dialogues. No paid change or recurring job.

## Prepare the browser release with a personalized practice coach and local tutor (December 18)

- Sensei now builds five-question sets from repeated misses, delayed recall and new material. An editable prompt can carry the selected lesson evidence into on-device tutoring. Choose the built-in browser API or explicitly load Qwen3 via WebLLM on compatible devices. The optional runtime stays outside the initial offline download. Added homepage shortcuts, an account link in Settings, sentence credits during practice, another browser engine option and an offline dark-theme check for all 23 tools.
- Changed src/studio/{Coach,coaching,localModel,Sensei,HomeTools.web,Practice,Revision,catalog}, src/LibraryScreens.tsx, public/service-worker.js, scripts/{prepare-reference,check-web}, browser tests, tests/coaching.test.ts, package files and README. npm ci, typecheck, all 143 tests, format and the 364-asset export passed. The full 30 Chromium journeys and five Firefox journeys passed before the last credit display and test isolation adjustment. Both WebKit cloud journeys passed after isolating the storage fixture from service worker interception. Repeating Chromium on the exact final build. All 250 exported MP3s decoded to non-silent audio. Both GitHub jobs and the Vercel preview passed on 774d8b4, including an enabled API response.
- Model integration loaded the real local runtime and used a test double for inference. Actual model quality, native-speaker review and physical-device testing remain unverified. The lesson bands are estimates. Next verify the new preview, publish to the approved main branch, check the public site, exercise live storage using disposable test records and confirm the deployment hash. No recurring task was created.

## Opt-in accounts and private group quizzes (December 18)

- Added account creation by random recovery code, sign-in, encrypted cross-browser merge, sign-out and online deletion. Study rooms support six quiz topics, two players sharing a device, shareable score links and private group quizzes with a leaderboard and a study board. Store writes use a separate derived proof and conditional updates. The service worker skips API paths. Local-only study remains the default.
- Added api/vault.mjs, src/studio/{Account,Rooms,combine,vault,matches}, navigation links, tests/vault.test.ts and three browser test files. Updated the worker, format command, test runner and README. npm ci on this lockfile, typecheck, all 142 tests, format and export passed. Two Chromium journeys exercised the real handler with ephemeral in-memory storage, including sign-in, delete, encrypted merge, stale saves, room creation, joining, posting and link play. Commit c7d8eca passed both GitHub checks and its Vercel preview was READY.
- Production publication is approved. Next check the hosted function, finish on-device tutor options and run all journeys. Live Blob writes still need verification. The service is intended for small groups. Anyone with a code controls that record. Score identity is trust-based, throttling is per function instance and record caps are checked at creation. Keep file backups. No paid plan was enabled.

## Study levels with vocabulary and sentence practice (December 18)

- Added Level course and linked it to the five guided paths, word lookup, kanji tracing, custom decks, listening, progress and spaced review. Includes 100 new typed grammar gaps and local preparation of 22,346 common terms and 15,126 example sentences with Tatoeba credits. The labels are study estimates. All answers remain local by default.
- Touched scripts/build-course.mjs and prepare-reference, src/studio course, patterns, directory, UI and review files, tests/course.test.ts, scripts/browser/course.mjs, check-web, README and dependency files. Added the Jisho data package and the server-only Vercel Blob SDK for the approved sync work. npm ci, typecheck, 139 tests, formatting, web export (361 assets), and the new Chromium course journey passed. The journey audits every generated item for identity, required fields and sentence credit. Full browser suite pending for this change.
- The owner approved private storage within the included allowance and publishing the tested site to production on December 18. A private store is connected. Next implement opt-in encrypted progress sync, invitation rooms and tutor personalization, then verify the combined release before publishing. Generated exercises and audio still need human review.

## Prepare an offline browser before travelling (December 18)

- Offline downloads is the twentieth browser tool. It checks the active app cache for lessons, dictionary data, 250 audio clips and stroke guides, checks for updates and offers advance downloads for the seven optional Japanese scanner files. Pause, resume or remove the optional files without touching study data. The worker carries matching versioned scanner files across updates. The install manifest now includes shortcuts to the daily plan, review, dictionary and scanner. The Settings screen and scanner link to the new tool.
- Updated public/{manifest.webmanifest,service-worker.js}, src/LibraryScreens.tsx, src/studio/{Offline,offlineFiles,Scan,Studio.web,catalog,directory}, tests/offlineFiles.test.ts, scripts/check-web.mjs, scripts/browser/downloads.mjs and README.md. npm ci on this lockfile, typecheck, all 137 tests, formatting, export (358 catalog entries) and 25 Chromium journeys passed in two batches. Downloaded all seven files before scanning, recognized horizontal and vertical samples offline, removed the scanner download and reopened the saved text offline. An additional local upgrade check switched from the previous worker to this one and verified one saved scanner pack plus a journal draft survived. Both GitHub jobs and Vercel passed for the preceding commit a8678af.
- The optional scanner is about 16 MB and cache capacity is browser-dependent. Home-screen installation, Japanese speech packs, camera conditions, actual model inference and a physical microphone still need device testing. New lessons and synthesized audio need human review. Next test the latest preview on a physical phone, expand reviewed level content, and add browser-engine coverage. Work is restricted to the web development preview. No scheduled or background changes have been configured.

## Filter study activities and pin favorites to Overview (December 18)

- Added activity filters, favorites, home shortcuts, compact mobile rows and portable favorite lists. Fixed an intermittent dictionary issue where a delayed close event could clear a newly opened search. Changed app/index.tsx, src/studio/{directory,DirectoryView,HomeTools,HomeTools.web,Studio.web,QuickLookup.web,portable,Transfer,studio.css}, tests/directory.test.ts, scripts/check-web.mjs, scripts/browser/{directory,beginner,lookup,visual}.mjs and README.md.
- npm ci, typecheck, 135 tests, format and export passed. All 24 Playwright journeys passed against the exported build in two batches. Added checks for a full offline beginner lesson including ten answers, progression to the K row after reload, activity filtering, favoriting and unpinning, and closing and reopening the dictionary in a single event loop turn. Reviewed mobile and desktop screenshots. No physical-device, real microphone or model testing. The previous branch head d0b2342 passed Vercel and both GitHub jobs.
- Next, add optional advance downloads for offline photo scanning and verify the service worker cache and installed app shortcuts. Keep the published production site unchanged.

## Read short stories with a daily word and topic quizzes (December 18)

- Story library adds 12 original four-line stories, line translations, 72 context cards and 84 comprehension and missing-word exercises. All stories open in Reading & subtitles, including dictionary annotations and dictation. Matching prompt IDs let a correct answer in the reader resolve a story miss. A local-date rotation covers each word once per 72 days. The topic URL tracks story navigation across reloads.
- Changed src/studio/{Stories,stories,Reader,Studio.web,catalog,insights,retryItems}, tests/stories.test.ts, scripts/check-web.mjs, scripts/browser/stories.mjs and README.md. npm ci on the current lockfile, typecheck, 133 tests, format and export passed. Chromium tested a gaming story, a wrong answer, the six-card round, furigana view, corrected comprehension, saving a word, and returning to all topics after reload. Tests verify 204 review IDs, choices, cloze reconstruction and rotation. Text and translations are drafts awaiting human review.
- Next, organize navigation and home shortcuts, run all journeys on the final export and verify Vercel and GitHub. Both GitHub checks and Vercel passed for d9ce119.

## Find unfamiliar kanji by drawing or components (December 18)

- Kanji explorer now accepts drawn queries, compares normalized strokes in order, and offers up to twelve candidate characters. A one-stroke tolerance can recover near misses. Picking a candidate shows its readings, guide and words. A separate filter intersects examples for 38 common components. Trace feedback now checks points along each stroke as well as endpoints. Neither drawings nor raw strokes are stored or uploaded.
- Edited src/studio/{Ink,KanjiFinder,Reference,catalog,handwriting}, tests/handwriting.test.ts, scripts/check-web.mjs, scripts/browser/finder.mjs and README.md. npm ci on current dependencies, typecheck, 131 tests, format and export passed. Chromium ran particles, tools and finder. With the network off, 日 plus 月 led to 明, a three-stroke drawing placed 三 first, and undo plus one-stroke tolerance still suggested 三. Tested using a simulated pointer, not a physical touch screen. Component groups are selected visual examples, and the geometry heuristic relies on conventional stroke order.
- Next, add interest-based reading and vocabulary packs, improve navigation among the growing list of tools and rerun all journeys. Vercel and both GitHub checks had passed for 7c72b87.

## Measure delayed recall and forecast memory reviews (December 18)

- Progress, Personal plan and the tool catalog now link to a local Memory report with period and skill filters, recognition, recall, listening, first versus repeat attempts, 24-hour and seven-day gaps, recurring misses and summary CSV export. Reused the FSRS replay logic for memory estimates. The forecast only models recorded recall attempts. It includes removed prompts and excludes new cards, so the actual study queues can differ. Review mistakes can now revisit current shared lesson questions and ignores removed lessons.
- Changed src/{LibraryScreens,review}, src/studio/{Memory,retention,Planner,Revision,Studio.web,catalog,retryItems,studio.css}, tests/{retention,retryItems}.test.ts, scripts/check-web.mjs, scripts/browser/memory.mjs and README.md. npm ci on current dependencies, typecheck, 128 tests, format and export passed. The forms, paths, Sensei, memory and workshop Chromium journeys passed. Tested the CSV against two actual typed answers, verified the filtered skill link and checked 320px layout. The report infers time gaps from matching prompt IDs, not unlogged exposure or external study.
- Next, add a way to find an unknown kanji by writing it or identifying its components. Rerun the full browser suite after integration and verify the protected branch deployment.

## Look up words in place and retest the exported app (December 18)

- Added the header dictionary and / shortcut outside inputs. Highlight a word or use a search to inspect kana, English, romaji, common inflections and passage examples. Listen and add a chosen sense to My words without leaving the lesson. The full words reference shares the improved search. Edited app/_layout.tsx, src/studio/{QuickLookup,QuickLookup.web,lookup,Reference,studio.css}, tests/lookup.test.ts and README.md.
- Added Playwright as a development dependency, a check:web command, scripts/check-web.mjs and 19 browser journeys in scripts/browser. Each group uses an isolated local Chromium context. npm ci, typecheck, all 124 tests, format and export passed. All 19 journeys passed across two batches, including a journal selection, saving a card, offline romaji lookup, restored journal, 320px width, backup merge, fake microphone, OCR and a stubbed LanguageModel. These do not cover real devices, genuine model inference or other browser engines.
- The Windows launch probe timed out on 31fbcfe after web checks passed. scripts/serve-web.mjs now accepts IPv4 and IPv6 loopback while retaining localhost and the existing port. The final server passed GET /reading on 127.0.0.1, localhost and [::1], followed by the layout and dictionary journeys. Recheck the remote Windows workflow. Next add delayed recall and memory estimates to Progress, and include shared lesson misses in the review queue.

## Create and exchange Japanese lessons (December 18)

- Lesson builder can turn a deck into a practice quiz or take a teacher’s own examples, prompts, distractors, explanations and credits. The editor supports revisions, retries, lesson-only JSON exchange and local backup. Strict schemas reject duplicate questions, ambiguous choices, unexpected fields and invalid versions. The exported lesson excludes learning history.
- Changed src/studio/{Workshop,packData,Challenges,Decks,Studio.web,catalog,insights,portable,Transfer}, tests/packData.test.ts and README.md. npm ci on current dependencies, typecheck, 122 tests, format and export passed. Chromium at 390px rejected duplicate distractors, saved a corrected lesson, retried a miss, downloaded a pack, removed it, imported it, reloaded and saved a second revision. No public sharing server is involved. Review the answers in imported or generated lessons for accuracy before use.
- Next, make the browser journeys reproducible in the repo and connect quick dictionary lookup across screens. The previous commit aecc6ca passed both GitHub checks and Vercel. An earlier Windows launcher check on a8767eb timed out after web checks passed.

## Pronunciation, timing and local speech support (December 18)

- Added 25 bundled words and dialogue replies, adjustable playback and a mora guide that separates long vowels, ん and small っ. The learner can record and replay an example, compare estimated relative pitch and volume curves, inspect clip duration and quiet gaps, and log self-confidence. Recordings are discarded. The last 250 ratings can travel in the browser backup. Optional, explicitly started transcription requires on-device Japanese recognition and never falls back to a remote speech service.
- Changed src/studio/{Pronunciation,Transcribe,soundAnalysis,Roleplay,portable,Transfer,Studio.web,catalog,studio.css}, tests/soundAnalysis.test.ts and README.md. npm ci on current dependencies, typecheck, 120 tests, format and export passed. Chromium checked two and three mora examples, slow playback, recording with a synthetic microphone, both graphs and saved self-ratings after reload. A generated 200 Hz test with a known quiet gap checked the estimator. This is visual feedback, not an accent or pronunciation score. Physical microphones and genuine Japanese speech-pack availability remain unverified.
- Next, add study partners’ ability to build and exchange practice packs without accounts, then run and document the combined browser regression checks.

## Japanese photo reader with on-device OCR (December 18)

- Scan Japanese supports a local image or mobile camera file, crop and rotation, horizontal blocks, a single line, scattered text and vertical Japanese. Review and edit the result before sending plain text to your bookshelf or dictionary. The page does not upload or persist the image. OCR uses same-origin Tesseract.js and Japanese models, loaded only when requested and cached after a successful first scan. The service worker skips the optional runtime on initial install.
- Changed package*.json, scripts/prepare-reference.mjs, public/service-worker.js, src/studio/{Scan,scanning,Reader,Studio.web,catalog,studio.css}, tests/scanning.test.ts and README.md. Included notices for OCR and the keyboard and schema libraries. npm ci, typecheck, 118 tests, formatting and web export passed. Headless Chromium recognized 日本語を勉強します in horizontal and vertical printed test images, opened the result in Reader and scanned horizontally again offline without sending an image. The engine logged warnings about unrecognized legacy training parameters. Real-world camera conditions and handwriting remain unverified.
- Next, improve pronunciation and listening feedback, add shareable practice material and retain repeatable browser regression checks. Keep the branch preview protected and the main branch unchanged.

## Focus timer, optional calendar reminders and browser guide (December 18)

- Personal plan now has a cross-page focus timer with pause, resume, five-minute breaks and a header link. A downloadable iCalendar file lets learners add a daily or weekday study event on their chosen calendar. The timer remains local to the current browser and is excluded from backups. No calendar is modified by the app.
- Changed app/_layout.tsx, src/studio/{FocusBadge*,FocusControls,focus,Planner,studio.css}, tests/focus.test.ts and README.md. npm ci on the same lockfile, typecheck, 116 tests, formatting and web export passed. Playwright checked pause across a reload, navigation from Learn, breaks, 320px and 390px widths, downloaded weekday recurrence, and offline review. Real calendar alerts depend on the calendar app. Next, integrate image-to-text input for the reader using local OCR.

## Cross-tool review and offline checks (December 18)

- Review, Mistake journal, Personal plan and Tools now open a combined list of missed study-tool items and due typed recall. The original IDs let correct retries resolve mistakes without modifying an earlier JLPT or challenge report. Rebuilt prompts use the saved deck and reference data, conjugation, guided units, culture, roleplay, tests, and guided reader dictation. Local imports are kept out of dictation history. The original core lesson journal remains available separately.
- Changed app/mistakes.tsx, src/LibraryScreens.tsx, src/studio/{Revision,retryItems,Planner,Studio.web,catalog,browser} and tests/retryItems.test.ts. npm ci on the same dependencies, typecheck, 114 tests, format and export passed. With the browser network disabled after the service worker installed, Playwright opened the mistake journal, corrected 飲む → 飲んだ, reloaded, checked the later review, opened the word dictionary, kanji diagram, N4 path and reader. Voice availability remains device-dependent. Next, add focus timers and calendar reminders, then verify all major flows on the same build.

## Guided study paths for N5–N1 (December 18)

- Added 25 short sample units, five per practice band. Each has four word cards, a usage note, a sentence with a reading, building from chunks and typed reproduction. Band-specific reading, kanji and practice links use the same selected band. Paths connect to Goals and exam reports. Latest answers update the 41-item checklist per band and a printable or downloadable personal study record. This is a draft learning aid, not certification or a complete JLPT syllabus.
- Changed src/studio/{Guided,tracks,Exams,Planner,Reader,Studio.web,catalog,insights,studio.css}, tests/tracks.test.ts and this handoff. npm ci verified for this lockfile. TypeScript, 112 tests, formatting and web export passed. Playwright at phone width checked N5 sentence building, a typing mistake, changing units, N2 vocabulary, N1 record and a jump to the corresponding reading. Rechecked Sensei and paths after the workspace resumed.
- Next, add optional reminder export, offline navigation checks and a review surface for any missed study-tool questions that the classic journal omits. The original English and Japanese content still needs independent review.

## Culture, daily quests and timed practice (December 17)

- Challenges adds 24 Japanese culture and everyday language questions in four themes. Each includes situational feedback and a browseable explanation. The mixed bank contains 170 questions spanning culture, grammar, particle practice and roleplay. Daily and weekly sets are deterministic in local time. Resume and review use stable attempt IDs. Retrying a question updates study skills without changing the original challenge result. Added untimed rounds, a 60-second sprint, corrections and downloadable results.
- Changed src/studio/{Challenges,quests,culture,catalog,Studio.web,Planner,insights} and tests/quests.test.ts. Current lockfile verified with npm ci. Typecheck, 111 tests, formatting and export passed. Playwright covered a partial daily challenge, reload, completion, results, weekly entry, a culture question and a simulated 60-second expiry. Questions remain drafts. Next, expand the guided paths within each practice band and give learners a revision plan and downloadable progress record.

## Offline grammar finder and optional on-device Sensei (December 17)

- Sensei searches the 77 existing grammar examples, resolves common question wording, compares patterns and offers a scored quiz, saved cards and practice links. Recent journal errors and a weak skill summary are available without a model. Study tools and Learn search now use the same catalog. The main Learn list starts with the original paths again.
- Optional Device AI requests a browser LanguageModel session for English and Japanese only after a learner chooses to ask. Modes include explanations, corrections, roleplay, quiz, reading and study advice. A learner can insert a draft or opt into a skill summary. Only bounded context is provided. Sessions are disposed and chat is not saved. No paid endpoint or keys.
- Changes in src/studio/{Sensei,tutor,catalog,Studio.web}, src/LibraryScreens.tsx and tests/tutor.test.ts. npm ci on the current lockfile, typecheck, 109 tests, formatting and web export passed. Playwright verified search from Tools and Learn, a scored lesson, unsupported-browser fallbacks, and chat cleanup with a simulated LanguageModel interface. Actual on-device generation and model quality are unverified. Next, add situational culture exercises and persistent daily and weekly challenges.

## Portable browser backups (December 17)

- Settings and Tools open Browser backup. Downloads include lesson answers plus decks, kanji notes, profile, test history and in-progress test, books, captions, reading positions, journal and draft. Plain JSON is private. No media, microphone clips or tutor sessions are exported. The older progress-only Settings format remains compatible.
- Files include package*.json for Zod, src/LibraryScreens.tsx, src/studio/{Studio.web,Transfer,portable}, tests/portable.test.ts. Incoming data is validated before a preview and an explicit merge. Local entries win conflicts by ID. Test history is capped at 30. Tool writes are rolled back on quota errors. Existing core progress merges are idempotent and may be retried after a quota failure.
- npm ci, typecheck, 106 tests, formatting and web export passed. Playwright populated a disposable browser with answers, cards, writing, exams and imported texts. Exported a file, cleared that sandbox, rejected an invalid file, merged twice, reloaded and checked counts and a saved journal entry. No account or automatic sync. Next, build an offline grammar finder and optional device model tutor, and simplify tool discovery.

## Roleplay, romaji typing and a private writing journal (December 17)

- Roleplay covers 17 situations and 49 turns. Learners can select an answer, type and compare against a model, or record and self-assess. Bundled reply clips are reused where available. New replies use device speech and include kana, etiquette and usage notes. Recordings expire when leaving a turn. Speech quality is self-assessed.
- Added 13 guided composition prompts plus free writing, sample texts, a manuscript grid, kana conversion, script counts, basic pattern warnings, draft recovery, editing, download and sentence cards. Added a WanaKana converter to typed deck, conjugation, roleplay and dictation practice. Hide card context until after recall. Speaking and writing goals now open the new activities.
- Changed package*.json, src/LibraryScreens.tsx, src/studio/{Roleplay,scenarios,TypeKana,Journal,composition,Practice,Conjugation,Reader,Decks,Planner,insights,Studio.web,studio.css}, tests/production.test.ts. npm ci after WanaKana, typecheck, 103 tests, formatting and web export passed. Chromium phone-width tests covered typed comparison, weak replies, speaking self-check with browser media handling, adding cards, kana conversion, draft reload, editing, and the reader and conjugation flows. Physical mic quality and native language review are unverified. Next, add portable browser data, an opt-in local tutor and a searchable tool catalog.

## Inflections, guided reading and local subtitles (December 17)

- Added a searchable reference and typed recall for 84 verbs and adjectives with 1,356 written/reading targets. Groups include godan, ichidan, irregular verbs and both adjective types. Explanations, retries, audio and saving to decks are available.
- Reading & subtitles brings 11 course texts and the 15 exam passages into a reader with comprehension checks, suggested furigana, word lookup including conjugated forms, dictation, card creation and saved positions. Learners can import text or SRT/VTT, pair captions with local audio or video, change speed, replay and loop a line. Re-select media after reload. Automatic word boundaries and readings are approximations. No media is uploaded or stored. Human review is still needed.
- Changed src/studio/{Conjugation,inflections,Reader,immersion,Studio.web,studio.css,insights}, src/LibraryScreens.tsx, tests/{inflections,immersion}.test.ts and this handoff. The lockfile is unchanged since npm ci. Typecheck, formatting, 101 tests and web export passed. Chromium at 390px checked inflected lookup, conjugation responses, retries, bookmarks and notes across a reload, custom text, dictation, SRT playback, caption looping and advancing with a generated local WAV. Next, expand roleplay, culture and composition and back up study tool data.

## Personal study plans and unofficial level practice (December 17)

- Added 80 original draft questions across N5–N1. Learners can take a placement check or timed and untimed practice, flag or skip questions, resume after reload, view section scores and explanations, print results and retry misses. Up to 30 previous tests are stored on this site.
- The personal plan uses a time budget, preferred focus, existing queues and recent attempts to suggest the next session. Added a 28-day activity calendar, weekly report, optional streak display, XP and milestones. Display name also updates the web sidebar.
- Changes span app/{_layout,daily-plan,index}.tsx, src/LibraryScreens.tsx, src/studio/{Studio.web,Exams,Planner,examBank,examScoring,insights,browser,useProfileName*,studio.css}, README.md and tests/{exams,insights}.test.ts.
- npm ci completed for the current lockfile. Typecheck, 97 tests, formatting and web export passed. Chromium exercised timed interruption, expiry, flags, retry, transcript, placement, plan customization and route persistence at phone width. Deck and particle smoke tests passed. No physical device or human language review. The placement suggestion is a small sample, not certification. Study tool preferences and paper histories need a portable backup. Next, add verb and adjective transformations, linked reading and media practice.

## Offline reference, handwriting and decks (December 17)

- Verified d4524ad3 on the Vercel branch alias. /learn, /mistakes and /offline-assets.json each returned HTTP 200.
- The new web Tools tab includes kanji and word search, animated stroke guides, a handwriting pad, a character map and mnemonics. Web startup/export extracts 2,387 kanji and diagrams and 28,185 word readings from pinned kanji-data and KanjiVG packages. See README and in-app sources for data terms.
- My decks includes manual editing, TSV import/export, kana and glossary collections, FSRS reviews, six practice modes, timed rounds and mistake retries. Custom cards and notes use separate local storage. Automatic handwriting feedback compares start/end points and stroke count only. Japanese speech depends on available voices.
- Changed app layout, Overview, Dictionary, Learn, app/studio.tsx, src/studio, tests/studioCards.test.ts, build scripts, package files, .gitignore and README. npm ci, typecheck, 94 tests, formatting, and web export with 345 offline assets passed. Chromium exercised the drawing pad, saving a word, deck import/reload, choice and matching rounds at phone width and desktop navigation.
- Next: timed JLPT-style practice, listening support, study reports and backup coverage for browser tools.

## Browser routing and particle corrections (December 17)

- The previous preview served / but returned HTTP 404 for a fresh /learn visit. vercel.json sends single-segment Expo routes to the app shell. The web UI now uses themed, touch-sized forms in Learn and Dictionary.
- Expanded particle practice to 20 prompts, wired individual retries to the mistake journal, and included due particles in the daily plan, forecast, and Progress. Kana-only inflected forms resolve to the same lesson entries.
- Changed app/_layout.tsx, app/daily-plan.tsx, src/studio styles, LibraryScreens, particle components and data, passage lookup, dailyStudyPlan, journal course and mapping, plus regression tests.
- npm ci, typecheck, 93 tests, format check and web export passed. A 390px browser opened a correction, cleared it with typed recall, and looked up のみました. Next verify deep links on Vercel and add the larger kanji reference.

## Persistent particle review and inflected passage lookup (December 8)

- Web particle questions have stable identifiers. Learn saves recognition and recall attempts through the existing study store. Review offers due sentences in typed mode using the existing FSRS scheduler. Earlier session-only answers have no saved history.
- The passage reader recognizes eight common forms for nine lesson verbs and shows the matched spelling alongside the dictionary form.
- Changed files: `src/particlePrompts.ts`, `src/ParticleClinic.tsx`, `src/ParticleClinic.web.tsx`, `src/LibraryScreens.tsx`, `tests/particleClinic.test.ts`, `src/passageMatches.ts`, `src/PassageLookup.web.tsx`, `tests/passageMatches.test.ts`.
- Verified npm ci, typecheck, 90 passing tests, repository formatting and web export with 338 offline assets. A phone-width Chromium test exercised recognition, typed review after navigation, scheduling after reload, and glossary lookup from 飲んだ.
- Next: surface particle corrections in the mistake journal and extend reading coverage with tested kana-only variants.

## Web passage lookup and typed practice (December 8)

- The lesson glossary accepts pasted Japanese text, matches the longest bundled spellings first, and opens entries for reading, meaning, and bookmarks. This is literal glossary lookup with session-only text.
- Particle practice is searchable in Learn and supports typed kana and romaji, explanations and targeted retries.
- Changed app/dictionary.tsx, src/PassageLookup platform components, src/passageMatches.ts, src/ParticleClinic.web.tsx, src/particlePrompts.ts, src/LibraryScreens.tsx and both focused test files.
- npm ci, typecheck, all 88 tests and repository formatting passed. The web export prepared 338 offline assets. A 390px Chromium smoke test completed a 12-item round, retried its missed item by typing, and opened a matched glossary definition from pasted text.
- Next: connect particle results to longitudinal review and expand the glossary beyond exact surface spellings. Full JLPT coverage, cloud sync and conversational AI are still open.

## Web particle practice (December 8)

- Learn now offers a 12-question contextual particle drill. Learners see a completed sentence and an explanation after each answer and can retry missed prompts. Round results are session-only.
- Files: src/ParticleClinic.web.tsx, src/ParticleClinic.tsx (native fallback), src/particlePrompts.ts, src/LibraryScreens.tsx and tests/particleClinic.test.ts.
- The focused Node test passed. Full installation, typecheck, suite, formatting and export are unverified locally. Next: verify the preview and exercise the missed-answer flow on a narrow screen.

## Current sprint: guided kana paths

- Added **Hiragana step by step** and **Katakana step by step** as selectable
  onboarding/daily-study paths and as entries on the Learn page.
- Both reuse the existing kana lesson rows, preserving the small lesson
  groups, offline sound, practice behavior, and local seen-progress.
- The path lists automatically include future row additions to `src/learning.ts`.
- Added `tests/kanaPaths.test.ts` for complete script coverage, stepwise
  progress, and selected daily-path routing.
- Files changed: `src/kanaPaths.ts`, `app/hiragana-path.tsx`,
  `app/katakana-path.tsx`, `src/overviewPath.ts`,
  `src/dailyStudyPlan.ts`, `src/LibraryScreens.tsx`,
  `tests/kanaPaths.test.ts`, `README.md`, `AGENTS.md`, and this document.
- **Verification:** On the feature commit plus these format-only corrections:
  `npm ci` succeeded, `npm run typecheck` succeeded, `npm test` passed
  **76/76 tests**, `npm run format:check` succeeded, and
  `npm run export:web` succeeded with **337 offline assets**.
  The feature commit's Vercel preview was READY. The final formatting/handoff
  commit needs its own preview build status checked before release.
- These paths track whether each character has been _studied_; they are **not**
  yet proficiency certifications.
- Updated the Hiragana and Katakana guided paths to require latest correct
  recall and listening attempts for every character in a row before marking
  that lesson step complete. Existing `seen` progress remains saved, and a
  learner is not re-certified until they complete the measured checks. Each
  row now exposes a direct listening-check action.
- Renamed the learning-path UI module from `LearningPath.tsx` to
  `learningPathView.tsx` to remove a Windows-only filename casing collision
  with `learningPath.ts`.
- Verification for this mastery update: `npm ci` succeeded,
  `npm run typecheck` succeeded, `npm test` passed **78/78 tests**, changed
  implementation files pass Prettier, and `npm run export:web` succeeded.
  The repository-wide `npm run format:check` remains a baseline failure,
  reporting 182 existing or line-ending-sensitive files; changed files were
  formatted and checked separately.
- Added a selectable **Complete beginner journey** overview path covering
  hiragana, katakana, basic sentences, everyday words, reading, listening,
  dates, travel, and planning. It routes through existing reviewed lesson
  content and does not claim official JLPT N5 certification.
- Fixed shared path completion logic so a later wrong answer removes a step
  from completion, while `seen` and local attempts remain unchanged.
- Files changed: `src/beginnerN5Path.ts`, `app/beginner-n5-path.tsx`,
  `src/learningPath.ts`, `src/dailyStudyPlan.ts`, `src/overviewPath.ts`,
  `tests/beginnerN5Path.test.ts`, `tests/kanaPaths.test.ts`, `README.md`,
  and this document.
- Verification for the beginner journey: `npm run typecheck` succeeded,
  `npm test` passed **80/80 tests**, changed files pass Prettier, and
  `npm run export:web` succeeded.
- Updated Android APK workflow triggers so app, source, asset, public, script,
  package, lockfile, app configuration, and workflow changes all request a
  test-arm64 build.
- Android work is paused until the user explicitly requests it to resume.
  Do not add Android features, broaden APK triggers, or claim device validation
  until that request. The Android APK workflow is now manual-only
  (`workflow_dispatch`) and does not run on pushes to `main`.
- Corrected the beginner journey reading route to open the real `desk-objects`
  passage and added topic-integrity coverage for its reading and listening steps.
- Verification after the routing fix: `npm run typecheck` succeeded,
  `npm test` passed **81/81 tests**, changed files pass Prettier, and
  `npm run export:web` succeeded.
- Added session-summary retry for missed kana: incorrect items are deduplicated
  and routed into a listening or review session. Correct items are not repeated.
- Verification after missed-answer retry: `npm run typecheck` succeeded,
  `npm test` passed **82/82 tests**, changed files pass Prettier, and
  `npm run export:web` succeeded.
- Added separate recognition, recall, and listening status to the Progress
  by-character list, with each skill using the latest attempt for that mode.
- Exposed the Complete beginner journey and katakana loanword practice directly
  in the Learn catalog, and added discoverability coverage for both routes.
- Added a prominent Kanji section to Learn with direct links to first-kanji,
  kanji reading, and kanji recall lessons.
- Increased the Windows preview launcher smoke-test timeout and preserved
  explicit failure reporting for packaged preview startup.
- Verification after catalog and progress updates: `npm run typecheck` succeeded,
  `npm test` passed **84/84 tests**, changed files pass Prettier, and
  `npm run export:web` succeeded.

## Recently completed in prior sprints

- `e1fcbbbb`: Mistake Journal with corrections, history filtering by skill,
  review links, and kana recognition/listening/recall separation.
- `c2c8ba4`: Daily plan with multiple due-review categories and 24-hour
  review forecast.
- Earlier: Expo/React Native learning platform, local storage, kana study
  and audio, grammar/vocabulary/reading/listening, guided study paths,
  FSRS reviews, offline web, and an Android test-build workflow.

## Known limitations and guardrails

- The public production branch lags the development branch. Avoid
  automatically merging hundreds of diverged changes without review.
- Physical Android install, audio, microphone, offline/caching, and low-end
  performance are not yet verified on a device.
- Japanese lesson content and synthesized pronunciations require qualified
  language review before claiming educational accuracy.
- AI conversational tutor and full JLPT N5–N1 content remain unimplemented.
- Learner progress is stored locally. Cloud accounts/sync are not present.
- Vercel preview protection can require sign-in.
- Node engine range currently allows Vercel to use Node 26, despite a
  configured project preference for Node 24.

## Next concrete development tasks

1. Verify this beginner-journey and latest-answer commit's preview deployment.
2. Continue core app features and polish without claiming unreviewed language
   or audio content is native-speaker validated.
3. Plan a reviewed development-to-production merge, checking divergence.
4. Android APK and physical-device work remain paused until the user asks.

**Handoff rule:** Every coding agent should read this document first and
append/update the sprint summary and next actions whenever code changes.
Do not claim checks passed until they actually run.
