import { Component, inject } from '@angular/core';
import { CatalogService } from '../../../application/catalog.service';
import { SpecialtyCardComponent } from '../../components/specialty-card.component';

@Component({
  imports: [SpecialtyCardComponent],
  templateUrl: './specialties.component.html',
})
export class SpecialtiesComponent {
  readonly specialties = inject(CatalogService).getSpecialties();
}
