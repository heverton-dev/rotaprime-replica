<!--
Handoff of one finding (A-NNN). Written by the Builder after the fix. Keys stay in English.
Status: fixed | false-positive | deferred   (Critical findings cannot be deferred)
fixed          -> Files, Test (existing paths in backticks) and Verify (command + observed result) required.
false-positive -> Notes required (why the defect does not exist at the audited location).
deferred       -> Notes required (blocker and who must decide).
-->
# Handoff A-NNN
- **Status:** fixed
- **Files:** `src/path/file.tsx`, `src/path/other.ts`
- **Test:** `tests/file.test.ts`
- **Verify:** node --test tests/file.test.ts -> exit 0; failing before fix (red), passing after (green)
- **Notes:** optional for fixed
