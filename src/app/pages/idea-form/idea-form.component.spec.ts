import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { IdeaFormComponent } from './idea-form.component';

describe('IdeaFormComponent', () => {
  let component: IdeaFormComponent;
  let fixture: ComponentFixture<IdeaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IdeaFormComponent],
      providers: [provideHttpClient(), provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(IdeaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable time spent until workaround is available', () => {
    expect(component.ideaForm.controls.timeSpent.disabled).toBeTrue();

    component.ideaForm.controls.workaround.setValue('Yes');

    expect(component.ideaForm.controls.timeSpent.enabled).toBeTrue();
  });
});
