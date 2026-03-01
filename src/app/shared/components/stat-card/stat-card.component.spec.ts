import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatCardComponent } from './stat-card.component';

describe('StatCard', () => {
  let component: StatCardComponent;
  let fixture: ComponentFixture<StatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StatCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display provided inputs', () => {
    component.title = 'Test';
    component.value = 42;
    component.change = '+5';
    component.changeLabel = 'since yesterday';
    component.icon = 'home';
    component.color = 'primary';
    component.changeType = 'positive';

    expect(component.title).toBe('Test');
    expect(component.value).toBe(42);
    expect(component.change).toBe('+5');
  });
});
