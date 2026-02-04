import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { LineData, UTCTimestamp } from 'lightweight-charts';

export type ConnectionKeys = Record<'real' | 'experimental' | 'legacy' | 'master', string>;
export interface TradeSettings { lotSize: number; leverage: number; }

@Injectable({ providedIn: 'root' })
export class TradingStateService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly keys = signal<ConnectionKeys>({ real: '', experimental: '', legacy: '', master: '' });
  private readonly telegramToken = signal('');
  private readonly trade = signal<TradeSettings>({ lotSize: 1, leverage: 1 });
  private readonly priceSeries = signal<LineData[]>([]);
  private readonly logs = signal<string[]>([]);
  readonly connectionKeys = this.keys.asReadonly();
  readonly telegram = this.telegramToken.asReadonly();
  readonly tradeSettings = this.trade.asReadonly();
  readonly chartData = this.priceSeries.asReadonly();
  readonly liveLogs = computed(() => this.logs().slice(-200));
  private priceSeed = 30000;
  private tickTimer?: ReturnType<typeof setInterval>;
  private logTimer?: ReturnType<typeof setInterval>;

  constructor() {
    this.seedSeries(); this.startEngines();
    effect(() => {
      const { lotSize, leverage } = this.trade();
      this.appendLog(`Trade settings updated → lot:${lotSize.toFixed(2)} leverage:${leverage.toFixed(1)}`);
    });
  }

  updateKey(key: keyof ConnectionKeys, value: string): void {
    const current = this.keys(); if (current[key] === value) return;
    this.keys.set({ ...current, [key]: value });
    this.appendLog(`Key ${key} captured (${value.length} bytes)`);
  }

  updateTelegram(value: string): void {
    if (this.telegramToken() === value) return;
    this.telegramToken.set(value);
    this.appendLog(`Telegram token synced (${value.length} bytes)`);
  }

  adjustTrade(field: keyof TradeSettings, delta: number, floor: number, precision: number): void {
    const next = { ...this.trade() };
    next[field] = Math.max(floor, +(next[field] + delta).toFixed(precision));
    this.trade.set(next);
  }

  private seedSeries(): void {
    const now = Math.floor(Date.now() / 1000) as UTCTimestamp;
    const points: LineData[] = [];
    let cursor = this.priceSeed;
    for (let i = 60; i >= 0; i -= 1) {
      cursor += this.randomDrift();
      points.push({ time: (now - i * 300) as UTCTimestamp, value: cursor });
    }
    this.priceSeries.set(points);
  }

  private startEngines(): void {
    this.tickTimer = setInterval(() => {
      this.priceSeed += this.randomDrift();
      this.appendPoint({ time: this.currentCandle(), value: this.priceSeed });
    }, 5000);
    this.logTimer = setInterval(() => {
      const { lotSize, leverage } = this.trade();
      this.appendLog(`Engine ping ${new Date().toISOString()} lot=${lotSize.toFixed(2)} lev=${leverage.toFixed(1)} seed=${this.priceSeed.toFixed(2)}`);
    }, 7000);
    this.destroyRef.onDestroy(() => {
      if (this.tickTimer) clearInterval(this.tickTimer);
      if (this.logTimer) clearInterval(this.logTimer);
    });
  }

  private appendPoint(point: LineData): void {
    const buffer = this.priceSeries();
    const index = this.searchIndex(buffer, point.time as number);
    const next = buffer.slice();
    if (index < buffer.length && buffer[index]?.time === point.time) next[index] = point;
    else next.splice(index, 0, point);
    if (next.length > 120) next.shift();
    this.priceSeries.set(next);
  }

  private searchIndex(series: LineData[], epoch: number): number {
    let low = 0; let high = series.length;
    while (low < high) {
      const mid = low + Math.floor((high - low) / 2);
      if ((series[mid].time as number) < epoch) low = mid + 1; else high = mid;
    }
    return low;
  }

  private appendLog(entry: string): void { const feed = this.logs(); this.logs.set([...(feed.length >= 200 ? feed.slice(feed.length - 199) : feed), entry]); }

  private currentCandle(): UTCTimestamp { return (Math.floor(Date.now() / 1000 / 300) * 300) as UTCTimestamp; }

  private randomDrift(): number { return +(Math.random() * 40 - 20).toFixed(2); }
}
