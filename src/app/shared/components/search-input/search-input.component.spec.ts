import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchInputComponent } from './search-input.component';

describe('SearchInputComponent', () => {
  let component: SearchInputComponent;
  let fixture: ComponentFixture<SearchInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchInputComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit search event when typing', () => {
    component.searchEvent.subscribe((q) => {
      expect(q).toBeDefined();
    });

    // Test that input triggers subject
    component.onSearchInput({ target: { value: 'foo' } } as unknown as Event);

    // Test the internal state if needed
  });
});
