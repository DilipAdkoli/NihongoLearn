import assert from "node:assert/strict";
import test from "node:test";
import {
  calendar,
  clock,
  newFocus,
  remaining,
  togglePause,
} from "../src/studio/focus.ts";
test("Focus timer preserves milliseconds while paused and recovers after suspension", () => {
  const started = newFocus("study", 25, 10000);
  const paused = togglePause(started, 22500);
  assert.equal(clock(remaining(paused, 78000)), "24:48");
  const resumed = togglePause(paused, 80000);
  assert.equal(remaining(resumed, 80000), 25 * 60 * 1000 - 12500);
  assert.equal(remaining(resumed, 9000000), 0);
  assert.equal(clock(0), "0:00");
});
test("Local calendar exports roll to the next slot and skip the weekend when requested", () => {
  const fri = new Date(2026, 11, 18, 21);
  const data = calendar(fri, "20:45", 20, true);
  assert.match(data, /DTSTART:20261221T204500/);
  assert.match(data, /DURATION:PT20M/);
  assert.match(data, /BYDAY=MO,TU,WE,TH,FR/);
  assert.match(data, /BEGIN:VALARM/);
  assert.ok(data.endsWith("END:VCALENDAR\r\n"));
  assert.match(calendar(fri, "22:00", 5, false), /DTSTART:20261218T220000/);
  assert.throws(() => calendar(fri, "25:61", 5, true));
});
