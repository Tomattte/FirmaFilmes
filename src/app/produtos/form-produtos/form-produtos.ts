import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { first } from 'rxjs';
import { Produtos } from '../service/produtos';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-form-produtos',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
  ],
  templateUrl: './form-produtos.html',
  styleUrl: './form-produtos.css',
})
export class FormProdutos {
  private formBuilder = inject(FormBuilder);
  private service = inject(Produtos);
  private snackBar = inject(MatSnackBar);
  private location = inject(Location);

  form: FormGroup = this.formBuilder.group({
    nome: [null],
    genero: [null],
    diretor: [null],
    preco: [null],
  });

  onSubmit() {
    this.service
      .list()
      .pipe(first())
      .subscribe({
        next: (produtos) => {
          // Maior id numérico da lista (ignora ids que não sejam números)
          const maxId = (produtos ?? []).reduce((max, p) => {
            const n = Number(p.id);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 0);

          const payload = {
            id: String(maxId + 1),
            ...this.form.value,
          };

          this.service
            .create(payload)
            .pipe(first())
            .subscribe({
              next: () => this.onSucess(),
              error: () =>
                this.snackBar.open('Erro ao salvar produto.', '', {
                  duration: 1000,
                }),
            });
        },
        error: () =>
          this.snackBar.open('Erro ao consultar produtos.', '', {
            duration: 1000,
          }),
      });
  }

  onSucess() {
    this.snackBar.open('Salvo!', '', { duration: 1000 });
    this.location.back();
  }

  onCancel() {
    this.location.back();
  }
}