import test from 'node:test';
import assert from 'node:assert/strict';
import { MasternexNadeScanner } from '../src/services/scanner/masternexNadeScannerAdapter.ts';

test('VIVELLA - MASTERNEX NADE-2.0 SNN Neuromorphic Anomaly Scanner', () => {
  const scanner = new MasternexNadeScanner();

  // 1. Normal ambient building telemetry
  const normalFrame = {
    timestamp: new Date().toISOString(),
    propertyId: 'prop_chicago_401',
    signals: [0.05, 0.02, 0.1, 0.05, 0.01, 0.0, 0.1, 0.02],
  };

  const normalRes = scanner.evaluateTelemetry(normalFrame);
  assert.equal(normalRes.isAnomaly, false);
  assert.equal(normalRes.issue, undefined);

  // 2. High-stress shock/structural anomaly telemetry
  const shockFrame = {
    timestamp: new Date().toISOString(),
    propertyId: 'prop_chicago_401',
    signals: [8.5, 9.2, 12.0, 15.0, 4.0, 3.5, 8.0, 6.0],
  };

  const shockRes = scanner.evaluateTelemetry(shockFrame);
  assert.equal(shockRes.isAnomaly, true);
  assert.ok(shockRes.issue !== undefined);
  assert.equal(shockRes.issue.type, 'structural');
  assert.match(shockRes.issue.severity, /high|critical/);
  assert.match(shockRes.issue.description, /MASTERNEX NADE-2\.0 SNN/);
});
