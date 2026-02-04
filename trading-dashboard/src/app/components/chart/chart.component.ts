import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, ViewChild, effect, inject } from '@angular/core';
import { IChartApi, ISeriesApi, LineSeries, createChart } from 'lightweight-charts';
import { TradingStateService } from '../../services/trading-state.service';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
})
export class ChartComponent implements AfterViewInit {
  @ViewChild('chartContainer', { static: true }) private readonly chartContainer!: ElementRef<HTMLDivElement>;
  private readonly state = inject(TradingStateService);
  private readonly destroyRef = inject(DestroyRef);
  private chart?: IChartApi;
  private series?: ISeriesApi<'Line'>;

  ngAfterViewInit(): void {
    this.chart = createChart(this.chartContainer.nativeElement, {
      layout: { background: { color: '#0b0d17' }, textColor: '#d1d5db' },
      grid: { vertLines: { color: '#131626' }, horzLines: { color: '#131626' } },
      timeScale: { borderColor: '#1ff2ff80' },
      rightPriceScale: { borderColor: '#1ff2ff80' },
      crosshair: { vertLine: { color: '#1ff2ff80' }, horzLine: { color: '#1ff2ff80' } },
      autoSize: true,
    });
    this.series = this.chart.addSeries(LineSeries, {
      color: '#1ff2ff',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
    });
    this.series?.setData(this.state.chartData());

    const effectRef = effect(() => {
      const dataset = this.state.chartData();
      if (dataset.length && this.series) this.series.setData(dataset);
    });
    const observer = new ResizeObserver(() => this.chart?.timeScale().fitContent());
    observer.observe(this.chartContainer.nativeElement);
    this.chart.timeScale().fitContent();

    this.destroyRef.onDestroy(() => {
      effectRef.destroy();
      observer.disconnect();
      this.chart?.remove();
    });
  }
}
