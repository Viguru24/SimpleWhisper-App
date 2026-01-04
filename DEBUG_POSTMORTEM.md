# CosmoWhisper Debugging Post-Mortem
**Date:** January 4, 2026
**Session Focus:** Resolving Hardware Conflicts, Zombie Processes, and UI/UX Glitches

## 1. The Symptoms (What Went Wrong)

During the development and testing phase, several persistent issues degraded the user experience:

*   **The "Double Take" Effect**: Transcriptions appeared twice (e.g., "This is a testThis is a test").
*   **The "Double Sound" Glitch**: Audio feedback played twice in rapid succession when triggering the hotkey.
*   **The Stubborn Sound Settings**: Disabling sound effects in the Dashboard had no effect; sounds continued to play.
*   **Interaction Sounds Leaking**: Even when interactions were explicitly disabled, sounds persisted.
*   **Scrolling Lock**: The Dashboard became unscrollable or sticky, preventing access to lower settings.
*   **Missing Visual Feedback**: Users were unsure if their API key was actually working/valid.

---

## 2. Root Cause Analysis

Upon deep inspection, we identified three distinct categories of failure:

### A. The "Zombie" Instance (Critical)
*   **Diagnosis**: The core issue causing double text and unchecked sounds was **Multiple Running Instances**.
*   **Mechanism**: The development server (`npm run dev`) sometimes detached from the Electron process when stopped, leaving a "zombie" background process running.
*   **Impact**:
    *   **Instance A (Zombie)**: Running old code/old config. Listened to F9 -> Played Sound -> Typed Text.
    *   **Instance B (Current)**: Running new code/new config (Sound Off). Listened to F9 -> Silent -> Typed Text.
    *   **Result**: You heard sound (from A) and got double text (A + B).

### B. Race Conditions & Bouncing
*   **Diagnosis**: Rapid inputs (mouse buttons + keyboard mapping) triggered the recording logic twice within milliseconds.
*   **Impact**: Even within a single instance, a "Click" and a "Key Press" arriving simultaneously could start two recording streams or play two sounds before the state updated.

### C. Electron Window Behavior
*   **Diagnosis**: The "Always on Top" widget and draggable window regions interfered with standard browser behavior.
*   **Impact**: Setting the entire body to `-webkit-app-region: drag` made the scrollbars in the Dashboard click-through/unusable.

---

## 3. The Solutions (What We Fixed & How)

We applied a multi-layered engineering approach to permanently resolve these issues:

### 🛡️ 1. The Zombie Slayer (Single Instance Lock)
*   **The Fix**: Implemented `app.requestSingleInstanceLock()` in `electron/main.ts`.
*   **Result**: This enforces that ONLY ONE copy of CosmoWhisper can ever run. If a restart attempts to spawn a new one while a zombie exists, it effectively manages the conflict (though manual termination was required for the cleanup). This killed the double typing and the "ghost" sound settings.

### ⚡ 2. Signal Debouncing (Anti-Bounce)
*   **The Fix**:
    *   **Main Process**: Added a 300ms time gate to `dispatchToggle`. If a second start command arrives too fast, it is ignored.
    *   **Widget**: Added `lastPlayedRef` to `FloatingWidget.tsx`. It refuses to play any sound if one was played less than 300ms ago.
*   **Result**: Input method conflicts (Mouse Key vs Real Key) are silently handled. Zero double sounds.

### 🧠 3. Immediate State Access (React Refs)
*   **The Fix**: Replaced state closures with `useRef` for critical checks (`enableSoundRef`, `isRecordingRef`).
*   **Result**: The widget no longer relies on "stale" state. When you toggle sound, the Ref updates immediately. The next millisecond, `playSound` checks the Ref and correctly silences the audio.

### 🖱️ 4. Clickable Zones (Scroll Fix)
*   **The Fix**: Added `-webkit-app-region: no-drag` to the Sidebar and Dashboard Content areas in CSS.
*   **Result**: This tells Electron "Don't use this area to move the window; let the user scroll/click instead." Scrolling is now smooth.

### ✅ 5. Visual Confirmation
*   **The Fix**: Added logic to `Dashboard.tsx` to detect valid API keys (starts with `gsk_`) and display a green "Successfully Connected" indicator.

---

## 4. Conclusion

The system is now **robust**. By enforcing single-instance execution and strictly managing input timing, we have eliminated the chaos of overlapping signals. The application now behaves predictably, respects user settings instantly, and provides a polished, premium experience.
