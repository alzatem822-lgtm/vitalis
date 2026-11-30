import { Component, inject } from '@angular/core';
import { CatalogService } from '../../../application/catalog.service';
import { AboutPanelComponent } from '../../components/about-panel.component';
import { DoctorCardComponent } from '../../components/doctor-card.component';

@Component({
  imports: [AboutPanelComponent, DoctorCardComponent],
  templateUrl: './about.component.html',
})
export class AboutComponent {
  readonly team = inject(CatalogService).getDoctors().slice(0, 3);
}
