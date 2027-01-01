# AWS Strands (TypeScript) + React Native: CopilotKit docs QA harness

QA harness for https://docs.copilotkit.ai/react-native/strands-typescript. Every reachable doc page is a screen in a real React Native app (Android), with the doc's snippets pasted **verbatim**; every page that works as documented gets a clip of a reader following it. Defects are listed in [FINDINGS.md](FINDINGS.md). The only allowed edits are marked `CHANGED:` or `ADDED:`.

## Layout

```
MyCopilotApp/   the app from the quickstart's `npx @react-native-community/cli init MyCopilotApp`
  index.js, server.ts         the quickstart (server.ts = its Copilot Runtime on the React quickstart's agent; doc version in doc-verbatim/, 8391)
  App.tsx, pages/index.ts     harness router: stsqa://page/<id> opens pages/<id>/App.tsx
  pages/<id>/                 one folder per doc page (its App.tsx and src/ files)
  runtime/pages-server.ts     page runtimes (8392): each guide page's Strands agent as an HttpAgent
backend/        Strands (TypeScript) agents from the guide pages, served by agent_server.ts (8393)
autorecorder/   clip recorder: doc + code in Chromium, demo on the emulator (actions/android.actions.ts)
tools/          probe-android.mts + probe-prompts.json (Android probe), build-apk.sh, ci/*.sh
doc-snapshot/   docs snapshot used by the drift check
assignment.json per-page status, findings and clip links
start-all.sh    starts every server on the harness ports (never 3000 / 8000)
```

## Run

1. Keys: `backend/.env` and `MyCopilotApp/.env` with `OPENAI_API_KEY=...` (see `.env.example`).
2. `cd MyCopilotApp && npm install`, `cd backend && npm install`, `cd autorecorder && npm install`.
3. Start an Android emulator (x86_64), then `bash tools/build-apk.sh` (builds and installs the debug APK, app id `com.mycopilotapp.strandsts`). On Windows both the SDK path and the build mirror must be short and space-free, e.g. `ANDROID_HOME='C:\Android\Sdk' QA_BUILD_DIR=/c/rs bash tools/build-apk.sh` (see the comment in the script). On an API 37 emulator grant the app `android.permission.ACCESS_LOCAL_NETWORK` (`adb shell pm grant ...`) or it cannot reach Metro.
4. `bash start-all.sh` (Metro 8390, runtimes 8391/8392, Strands agents 8393; it boots the emulator and installs the APK unless `NO_EMU=1`).
5. Open a page: `adb shell am start -a android.intent.action.VIEW -d stsqa://page/<id> com.mycopilotapp.strandsts`.
6. Probe a page: `cd autorecorder && npm run probe -- <id>`. Film a ✅ page: `npm run record -- --pages=<id>` (starts the device mirror on 8399).
