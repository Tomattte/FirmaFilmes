import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormEditProduto } from './form-edit-produto';

describe('FormEditProduto', () => {
  let component: FormEditProduto;
  let fixture: ComponentFixture<FormEditProduto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormEditProduto],
    }).compileComponents();

    fixture = TestBed.createComponent(FormEditProduto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
