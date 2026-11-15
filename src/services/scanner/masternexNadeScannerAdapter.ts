/**
 * services/scanner/masternexNadeScannerAdapter.ts
 *
 * Implements MASTERNEX.os NADE-2.0 Spiking Neuromorphic Anomaly Detection for VIVELLA.
 * Evaluates structural strain, vibration telemetry, and thermal differentials on mobile/edge
 * devices with sub-milliwatt efficiency.
 */

import type { ScannerHit, ConditionIssue } from '../../types';

export interface SensorTelemetryFrame {
  timestamp: string;
  propertyId: string;
  // 8-dimensional normalized telemetry vector:
  // [strain_x, strain_y, vibration_hz, acoustic_spl, thermal_delta, tilt_deg, moisture_pct, pressure_hpa]
  signals: number[];
}

export class MasternexNadeScanner {
  private membrane: Float32Array;
  private readonly decayBeta: number = 0.85;
  private readonly threshold: number = 1.0;
  private readonly hiddenDim: number = 16;
  private readonly weights: number[][];

  constructor() {
    this.membrane = new Float32Array(this.hiddenDim);
    // Initialize synaptic weights
    this.weights = [];
    for (let h = 0; h < this.hiddenDim; h++) {
      const row: number[] = [];
      for (let i = 0; i < 8; i++) {
        row.push(Math.sin((h + 1) * (i + 1) * 0.7) * 0.35);
      }
      this.weights.push(row);
    }
  }

  /**
   * Reset internal membrane state.
   */
  public reset(): void {
    this.membrane.fill(0);
  }

  /**
   * Process a telemetry frame and evaluate for neuromorphic structural anomalies.
   */
  public evaluateTelemetry(frame: SensorTelemetryFrame): {
    anomalyScore: number;
    isAnomaly: boolean;
    issue?: ConditionIssue;
  } {
    const sigs = frame.signals;
    let spikeCount = 0;

    for (let h = 0; h < this.hiddenDim; h++) {
      // 1. Leaky decay
      let v = this.membrane[h] * this.decayBeta;

      // 2. Synaptic integration
      const row = this.weights[h];
      for (let i = 0; i < 8; i++) {
        v += row[i] * (sigs[i] || 0);
      }

      // 3. Spike and soft reset
      if (v >= this.threshold) {
        spikeCount++;
        this.membrane[h] = 0;
      } else {
        this.membrane[h] = Math.max(-0.5, v);
      }
    }

    // Normal baseline is 1-2 spikes (< 15% firing rate)
    const firingRate = spikeCount / this.hiddenDim;
    const anomalyScore = Math.min(1.0, firingRate * 2.5);
    const isAnomaly = anomalyScore >= 0.65;

    if (!isAnomaly) {
      return { anomalyScore, isAnomaly: false };
    }

    const severity = anomalyScore >= 0.85 ? 'critical' : 'high';
    const issue: ConditionIssue = {
      id: `nade_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: 'structural',
      severity,
      description: `MASTERNEX NADE-2.0 SNN detected severe structural vibration and strain anomaly (confidence: ${(anomalyScore * 100).toFixed(1)}%)`,
      confidence: anomalyScore,
    };

    return { anomalyScore, isAnomaly: true, issue };
  }
}
