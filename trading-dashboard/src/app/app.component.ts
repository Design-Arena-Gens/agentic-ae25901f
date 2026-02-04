import { Component } from '@angular/core';
import { ChartComponent } from './components/chart/chart.component';
import { LogComponent } from './components/log/log.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SidebarComponent, ChartComponent, LogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {}
