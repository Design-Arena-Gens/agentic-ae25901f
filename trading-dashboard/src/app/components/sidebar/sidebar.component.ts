import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TradingStateService } from '../../services/trading-state.service';

interface KeyField {
  label: string;
  key: 'real' | 'experimental' | 'legacy' | 'master';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  protected readonly connectionKeys = this.state.connectionKeys;
  protected readonly telegram = this.state.telegram;
  protected readonly tradeSettings = this.state.tradeSettings;
  protected readonly keyFields: KeyField[] = [
    { label: 'Real Connection Key', key: 'real' },
    { label: 'Experimental Key', key: 'experimental' },
    { label: 'Legacy Key', key: 'legacy' },
    { label: 'Master Key', key: 'master' },
  ];

  constructor(private readonly state: TradingStateService) {}

  protected updateKey(field: KeyField['key'], event: Event): void {
    const target = event.target as HTMLInputElement;
    this.state.updateKey(field, target.value.trim());
  }

  protected updateTelegram(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.state.updateTelegram(target.value.trim());
  }

  protected decreaseLot(): void {
    this.state.adjustTrade('lotSize', -0.05, 0.01, 2);
  }

  protected increaseLot(): void {
    this.state.adjustTrade('lotSize', 0.05, 0.01, 2);
  }

  protected decreaseLeverage(): void {
    this.state.adjustTrade('leverage', -0.5, 1, 1);
  }

  protected increaseLeverage(): void {
    this.state.adjustTrade('leverage', 0.5, 1, 1);
  }
}
