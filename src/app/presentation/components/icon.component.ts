import { Component, computed, input } from '@angular/core';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CirclePlus,
  ClipboardList,
  Cross,
  GripVertical,
  HeartPulse,
  LocateFixed,
  LucideAngularModule,
  LucideIconData,
  Mail,
  MapPin,
  Menu,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  BriefcaseMedical,
  X,
} from 'lucide-angular';

const icons: Record<string, LucideIconData> = {
  activity: Activity,
  arrow: ArrowRight,
  back: ArrowLeft,
  down: ArrowDown,
  up: ArrowUp,
  calendar: CalendarDays,
  check: Check,
  chevron: ChevronRight,
  select: ChevronDown,
  plus: CirclePlus,
  clipboard: ClipboardList,
  cross: Cross,
  grip: GripVertical,
  heart: HeartPulse,
  locate: LocateFixed,
  mail: Mail,
  pin: MapPin,
  menu: Menu,
  scan: ScanLine,
  shield: ShieldCheck,
  stethoscope: Stethoscope,
  case: BriefcaseMedical,
  close: X,
};

@Component({
  selector: 'v-icon',
  imports: [LucideAngularModule],
  template: '<lucide-icon [img]="icon()" [size]="size()" aria-hidden="true" />',
  styles:
    ':host { display:inline-flex; vertical-align:middle; flex:none; } lucide-icon { display:flex; }',
})
export class IconComponent {
  readonly name = input.required<string>();
  readonly size = input(20);
  readonly icon = computed(() => icons[this.name()] ?? Cross);
}
