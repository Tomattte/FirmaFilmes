import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EMPTY, Observable } from 'rxjs';
import { Produto } from '../model/produto';
import { Produtos } from '../service/produtos';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-form-edit-produto',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
  ],
  templateUrl: './form-edit-produto.html',
  styleUrl: './form-edit-produto.css'
})

export class FormEditProduto {
  private servicoProduto = inject(Produtos);
  private route = inject(ActivatedRoute);
  private formBuilder = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);
  private location = inject(Location);

  private idParam = this.route.snapshot.paramMap.get('id');
  private id = Number(this.idParam);

  form: FormGroup = this.formBuilder.group({
    nome: [null],
    genero: [null],
    diretor: [null],
    preco: [null],
  });

  p$: Observable<Produto> = this.idParam
    ? this.servicoProduto.getOne(this.id)
    : EMPTY;

  constructor() {
    if (this.idParam) {
      this.p$.subscribe({
        next: (j) => {
          this.form.patchValue({
            nome: j.nome,
            genero: j.genero,
            diretor: j.diretor,
            preco: j.preco
          });
        },
        error: (e) => {
          console.log(e);
          this.snackBar.open('Erro ao carregar produto.', '', { duration: 3000 });
        },
      });
    }
  }

  onSubmit(): void {
    if (!this.idParam) {
      return;
    }

    this.servicoProduto.update(this.id, this.form.value).subscribe({
      next: () => this.onSuccess(),
      error: (e) => {
        console.log(e);
        this.snackBar.open('Erro ao atualizar produto.', '', { duration: 3000 });
      },
    });
  }

  onSuccess(): void {
    this.snackBar.open('Atualizado com sucesso!', '', { duration: 2000 });
    this.location.back();
  }

  onCancel(): void {
    this.location.back();
  }
}