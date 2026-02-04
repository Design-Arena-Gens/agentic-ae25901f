import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, ViewChild, effect, inject } from '@angular/core';
import { TradingStateService } from '../../services/trading-state.service';

@Component({
  selector: 'app-log',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './log.component.html',
  styleUrl: './log.component.css',
})
export class LogComponent implements AfterViewInit {
  @ViewChild('logViewport', { static: true }) private readonly logViewport!: ElementRef<HTMLDivElement>;
  protected readonly logs = this.state.liveLogs;

  constructor(private readonly state: TradingStateService) {}

  ngAfterViewInit(): void {
    effect(() => {
      const entries = this.logs();
      if (!entries.length) return;
      queueMicrotask(() => this.scrollToEdge());
    });
  }

  private scrollToEdge(): void {
    const element = this.logViewport.nativeElement;
    element.scrollTop = element.scrollHeight;
  }
}
