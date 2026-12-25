# Life RPG — Telegram Mini App

React 18 + Vite 5, plain JSX (no TypeScript). Deployed on Vercel; `api/*.js` are Vercel serverless functions.
Commands: `npm run dev`, `npm run build` (the only check available — there are no tests or linter).

## Rules for saving tokens
- `src/App.jsx` is ~10.8k lines. **Never read it in full.** Find the right spot with Grep (`function Name`) or the map below, then read only that range (offset/limit, 100–300 lines).
- The line numbers below are approximate (they drift with edits): use them as a starting point, then confirm with Grep.
- Subagents from `.claude/agents` should run only when they are clearly needed (big review, refactor, build error): each run is expensive.

## Files
| File | What it is |
|---|---|
| `scene.html` + `src/game/` | **New game foundation** (PixiJS 8, drawn art). `engine/`: `world` (canvas, camera, 844-unit-high coords), `tween` (Timeline: hitStop/slow), `actor` (image → live mesh: breath + cloth zones, poses), `fx`, `audio` (synth). `scenes/`: `camp`, `battle`. `content/actors.js`: anchors/cloth zones/enemy stats. `scene.js`: live demo page (`?manual` = step frames from tests via `__world.step(ms)`). Art pipeline: `tools/art/cutout.py`. Do not generate images: write prompts for the user (Nano Banana) |
| `tools/blender/` | Blender scene of the hero's room (dusk Tashkent window), rendered headless via `bpy`: `build.sh <workdir>` downloads assets and renders; `room.py` (scene, params `s`/`spp`/`crop`/`out`), `hero.py` (pose helpers for the Snow rig), `tex.py` (painted textures: city, ikat rug, screen, posters). Hero = Snow by Blender Studio, **CC-BY: credit required in the game**; furniture = Poly Haven, CC0 |
| `src/App.jsx` | The whole game: logic, state, UI, all tabs. Theme = `COLORS` (paper palette) + the CSS block in `LifeRPG` ("PAPER THEME" overrides at its end) |
| `src/actionsUI.jsx` | Game UI for the Actions section: `DayRoad`, `ActionTicket` (stamp «ГОТОВО»), `PixelIcon`/`StatTile`, `StreakFlame`/`FlameIcon` (8 flame tiers, `flameTier`), `ChestCeremony` (portal), `EnergyPips`, `TrainingSoon`; `STAT_RU`/`STAT_COLOR` |
| `src/goalsUI.jsx` | Goals section UI ("atlas of expeditions"): `RidgePanorama` (goal = mountain), `GoalTrail` (camps 25/50/75 + summit flag), `DeadlineSeal`, `TrophyShelf`/`TrophyCup`, `SpherePicker`, `GoalCeremony` (camp toast / summit portal), `SPHERE_META`/`sphereMeta`, `GOAL_CAMPS`/`GOAL_SUMMIT` rewards |
| `src/profileUI.jsx` | Profile UI: `HeroPaperDoll` (pixel hero + 7 equipment slots by rarity), `GearIcon`, `Medal`, `AchievementBoard`, `AchievementToast` (portal banner), `SectionTile`, `TitleSheet`, `RARITY_TONE` |
| `src/financeUI.jsx` | Finance UI ("treasury"): `TreasuryScene`, `DebtBossSprite`/`HpBar`/`DamagePop`, `PiggyJar`, `WeekBars`, `GradeBadge`, `QuickEntrySheet` (bottom-sheet entry for expense/income/taxi order), `CatIcon`/`CatBadge`/`CAT_COLOR`, `fmtMoney` |
| `src/creatorUI.jsx` | YouTube UI ("creator studio"): `StudioScene`, `PlayPlaque`, `SUB_MILESTONES`/`milestoneInfo`, `RhythmDots`, `StageTrack`, `fmtCompact` |
| `src/shopUI.jsx` | Shop UI ("Vera's shop"): `ShopScene` (counter + Vera portrait + speech), `DailyLoginStrip`, `ItemTile`, `MiniChest`, `ReceiptModal` (paid stamp), `PrizeModal`, `RAR` |
| `src/lifeUI.jsx` | Life events + chronicle UI: `DayScale` (good/bad scale), `ActivityHeatmap` (weeks × days, tap to filter), `WeekBalance` |
| `src/settingsUI.jsx` | Settings UI: `SaveCrystal`, `Toggle`, `HoldButton` (press-and-hold confirm), `SettingsSection` (accordion) |
| `src/homeUI.jsx` | Home HUD: `DayBoard` (route progress + next steps with quick complete), `HeroBubble` (tap-hero lines with action), `MentorNote` (Kaylen's daily line) |
| `src/rarityFX.jsx` | Unified rarity system: `RARITY_ORDER`/`RARITY_META` (Common→Mythic), `RARITY_THEMES` (gold/fire/void/frost/nature/autumn/holo), `RarityCard` (frame by tier, particles, LIMIT ribbon), `RarityLabel`, `RarityIcon`, `RarityBurst` (reveal background + banner) |
| `src/heroGearFX.jsx` | Gear drawn on the 18×53 pixel hero: `gearLayers(gear, room)` → { back, body, head, front } per slot/tier (weapon fire→dragon, armor holy, helmet cosmos, gloves storm, shoes nature, accessory ocean, artifact frost); `gearFromSlots(equipmentSlotsView(...))`. Used by `HeroSprite` (profileUI, exported) and the room `Hero` (`PixelRoomScene gear`) |
| `src/revealFX.jsx` | Premium rarity: `FAMILIES` (7 themes: holy/cosmos/dragon/ocean/frost/nature+autumn/storm; `familyOf(theme, rarity)` maps item themes gold/holo/void/fire/…), `CollectibleCard` (legendary/mythic card: themed frame, wings, crest, live canvas, holo, orbit creature for Mythic), `TitlePlate` (title nameplate per rarity/theme), `RevealCeremony` (portal: themed card back → charge → burst → banner; quick pop for Common–Epic), `CardViewer`, `revealSfx` (Web Audio score per theme); cosmetics: `ThemedFrame`/`THEMED_FRAMES`, `ThemedAuraGroup`/`THEMED_AURAS`, `AnyFrame`/`AnyAuraArt`/`AnyAuraGroup` (dispatch drawn art vs themed), `COSMETIC_THEME`; shop: `PremiumTile`, `ItemPreview` |
| `src/artFX.jsx` | Hand-drawn animated art: `ItemArt` (per item id: dragon-armor, phoenix-feather, void-cloak, sun-crown, frost-heart, world-sprout, path-crown), `AvatarFrame` (`FRAME_ART`: neon / ocean / dragon), auras `AuraArt`/`AuraGroup` (`AURA_ART`: spark / fire / void / dragon; room aura via `PixelRoomScene aura` prop) |
| `src/progressUI.jsx` | Progress section UI: `SkyIslandsMap` (current world map: 9 floating islands = 9 stats, 6 stages, bridges, sky by time of day, `celebrate` burst on stage-up), legacy `WorldMapPixel`, `LANDS`, `stageOf`, `StageMini`, `HeroRankCard` (`rankOf`), `StatRow` |
| `src/councilUI.jsx` | Kaylen HQ UI: `NpcPortrait` (16×16 pixel mentors), `RoundTable` scene, `NPC_BRAIN` (AI provider per mentor), `NPC_POWERS` (which section each mentor may edit), `npcPresence` (daily schedule), `AffinityHearts`; living meeting: `useWalkers`/`pathToSeat`/`NpcBody`/`CouncilStage` (walk-in with bubbles), `localBanter`, voices: `NPC_VOICE` (Gemini voice + style per mentor), `speakLine` (queued AI voice via `/api/tts`, device-voice fallback), `unlockVoices`, `stopSpeaking`, `PortraitFrame` (hall gallery) |
| `src/pixelRoom.jsx` | Home scene: pixel room SVG (195×422 units) with the Tashkent window, time of day, the hero sprite; room catalog/slots (`ROOM_CATALOG`, `ROOM_SLOTS`, `SLOT_BOX`), `RoomItemThumb` |
| `src/telegramStorage.js` | Storage: Telegram DeviceStorage → localStorage fallback |
| `src/main.jsx` | Entry point |
| `api/ai.js` | AI router across several providers (Groq, Gemini, Grok, OpenRouter, Mistral, Cerebras, NVIDIA); keys come from env |
| `api/tts.js` | Mentor voices: Gemini TTS (`GEMINI_API_KEY`, optional `GEMINI_TTS_MODEL`) → WAV base64 |
| `api/youtube*.js` | YouTube stats and OAuth |

## Map of `src/App.jsx` (line → what)
**Systems and helpers**
- 171 Feedback (motion/sfx/haptic): `gameFeedback`, `FeedbackLayer`, `FeedbackSettingsCard`
- 440 Art: character sprites (8 body types), room background
- 549–700 Random events, equipment tiers, `economistPayout`
- 704–990 Finance: debts, `computeNetWorth`, `financialHealth`, `financeMonthSummary`; YouTube helpers (852–925)
- `RoomShopPanel` (room furniture shop, paper style), economy: crystals/tickets, shop, wheel of fortune
- 1303 economy helpers (`buildDailyShop`, `buildWheel`, `grantWheelPrize`); `applyCoinLedger`
- 1459–1505 Backups and cloud payload
- 1547 `xpNeeded`, 1550 `computeEnergy`
- 1531–1640 Loans/amortization, `migrateFinance`
- 1660–1950 AI: `callClaudeAPI`/`WithRetry` (calls `/api/ai`), JSON parsing, habit plan, goal splitting
- 1952 Body/calories: BMR/TDEE/macros; 1997 AI calorie counting from text/photo
- 2058 **`defaultState`** — the state shape; 2190 `resetBrokenStreaks`, 2202 `ensureDailyContent`, 2292 anti-farm, 2299 **`applyXP`**
- `buildDayRoute` / `rollDayChest`: daily route frozen in `state.dayRoute` (chest progress), chest rewards; `claimDayChest` lives in `LifeRPG`
- 2315–2510 Basic UI: `Bar`, `Card`, `Tag`, `SubNav`, `PillTabs`, `ScreenHeader`…

**Navigation and hubs (v14, 5 sections)** — 2440
- `ACHIEVEMENTS` (built with `achDef`; themes in `ACH_THEME`; Legendary+ unlocks go to `revealQ` ceremony in `LifeRPG`, others to `achQueue` toast: cat/kind/target/value → progress; optional `theme`), `ACH_CATS`, `LEGACY_TITLES`; limited monthly achievements `limitedAchievementsFor(mk)` and `allAchievements(state)` (use this, not ACHIEVEMENTS, for checks/lists)
- 2568 `ActionsHub`, `GoalsHub` (+`GoalForm`, goal AI prompts `GOAL_ENGINE_SYSTEM_PROMPT`/`GOAL_REALITY_SYSTEM_PROMPT` right above it), 3020 `ProgressWorldMap`, 3111 `ProgressHub`, `ProfileHub` (+`AchievementsPage`, `achievementItems`, `equipmentSlotsView`, `gearCard`; `EQUIPMENT_SLOTS` have `fx` theme + `names` per tier I–V; tier-ups to Legendary+ trigger a ceremony via `state.gearSeen`)
- NPC council: `COUNCIL_NPCS`, `mentorBrief`/`npcDailyLine`/`pickMeetingSpeakers`/`mentorSystemPrompt`, `applyMentorActions`/`undoMentorItems` (mentor edits with undo), `CouncilTab` (hall / round-table meeting / DM); handlers `askMentor`, `askBanter`, `talkToNpc`, `approveMentorDecision` live in `LifeRPG`

**3746 `LifeRPG` — the main component** (state, effects, handlers; ~2000 lines, up to ~5840). Goal rewards: `goalProgressState` (camps/summit, once per goal), `advanceGoalByQuest` (linked quest completion moves progress up to 90%), `goalFx` → `GoalCeremony`

**Main screen / HUD** — 5837
- `PlayerCharacter` 5867, `GameModal` 5911, `LeftGameMenu` 6032, `RightStatsPanel` 6053, `DailyGoalsPanel` 6103, `GameSceneCenter` 6136, `BottomGameNav` 6170
- Modals: `IdentityModal` 6201, `ParamsModal` 6253, `CheckinModal` 6285
- Background: `WeatherCanvas` 6416, `LivingBackground` 6463; `HomeTab` 6499 (day board from `state.dayRoute`, `heroLines`, greeting once per session)

**Tabs**
| Line | Tab | Line | Tab |
|---|---|---|---|
| 7568 | QuestsTab (+QuestCard 6546) | 9643 | MentorTab |
| — | (GoalsTab removed; see GoalsHub) | 9802 | WorldTab |
| 8031 | StatsTab | 9877 | EventsTab (+`lifeHistory`, `dayKeyOf`; `state.lifeLog`, `logLifeEvent` once-per-day for positive, `undoLifeEvent`) |
| 8134 | ShopTab (+`DAILY_LOGIN_TABLE`, `LIMITED_MONTHLY`/`limitedItemFor`, `SHOP_CHESTS`, `FORGE_RATE`, `COSMETIC_LOOK`; EconomyPanel merged in) | 9219 | YouTubeHQ (+`parseAiIdeas`, `ytWeekStart`; YouTubeTab merged in; rewards via `onCreatorAction` stage/publish) |
| 8313 | ChronicleTab (+`CHRONICLE_IMPORTANT`, chapters by week, diary moods) | 10709 | GarageTab |
| 8397 | HabitsTab | 11031 | SettingsTab (+`WHATS_NEW`, `DIFFICULTY_INFO`; snapshots `listSnapshots`/`takeSnapshot` near `LOCAL_BACKUP_KEY`; `applyCalmMode`, `hapticsOn` pref) |
| 8723 | FinanceTab (+`financeScore`, `DEBT_TACTICS`) | 11430 | BodyTab (+NutritionCard 10249) |
| 11548 | CalendarTab | 11629 | InventoryTab |

## What's installed in `.claude/` (from Everything Claude Code, MIT — see `.claude/ECC-LICENSE`)
Picked selectively for this project.
- **Skills:** `react-patterns`, `react-performance`, `frontend-patterns`, `vite-patterns`, `frontend-design-direction`, `browser-qa`, `verification-loop`, `context-budget`, `strategic-compact`
- **Agents:** `planner`, `architect`, `code-architect`, `code-explorer`, `code-reviewer`, `react-reviewer`, `typescript-reviewer` (also covers JS and `api/`), `security-reviewer`, `silent-failure-hunter`, `react-build-resolver`, `performance-optimizer`, `code-simplifier`, `refactor-cleaner`, `e2e-runner`, `a11y-architect`, `doc-updater`
- `doc-updater`: in this project the code map lives in `CLAUDE.md` (the "Map of `src/App.jsx`" section), not in `docs/CODEMAPS`.
