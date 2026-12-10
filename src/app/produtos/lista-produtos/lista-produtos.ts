import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { catchError, filter, of, switchMap } from 'rxjs';
import { Produto } from '../model/produto';
import { Produtos } from '../service/produtos';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  MatPaginatorIntl,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { PaginatorPtBr } from './paginator-pt-br';

@Component({
  imports: [
    CurrencyPipe,
    MatTableModule,
    MatSnackBarModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatPaginatorModule,
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginatorPtBr }],
  selector: 'app-lista-produtos',
  styleUrl: './lista-produtos.css',
  templateUrl: './lista-produtos.html',
})
export class ListaProdutos {
  private produtosService = inject(Produtos);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  displayedColumns = ['id', 'nome', 'genero', 'diretor', 'preco', 'acao'];

  produtos = signal<Produto[]>([]);
  carregando = signal(true);

  // Filtros
  busca = signal('');
  precoMin = signal<number | null>(null);
  precoMax = signal<number | null>(null);

  filtrosAtivos = computed(
    () =>
      this.busca().trim() !== '' ||
      this.precoMin() !== null ||
      this.precoMax() !== null
  );

  produtosFiltrados = computed(() => {
    const termo = this.normalizar(this.busca().trim());
    const min = this.precoMin();
    const max = this.precoMax();

    return this.produtos().filter((p) => {
      if (termo && !this.normalizar(String(p.nome ?? '')).includes(termo)) {
        return false;
      }

      if (min !== null || max !== null) {
        const bruto = p.preco as unknown;
        const preco =
          bruto === null || bruto === undefined || String(bruto).trim() === ''
            ? NaN
            : Number(bruto);

        // Com filtro de preço ativo, itens sem preço válido ficam de fora
        if (Number.isNaN(preco)) return false;
        if (min !== null && preco < min) return false;
        if (max !== null && preco > max) return false;
      }

      return true;
    });
  });

  // Paginação
  pageIndex = signal(0);
  pageSize = signal(5);
  pageSizeOptions = [5, 10, 25];

  produtosPagina = computed(() => {
    const inicio = this.pageIndex() * this.pageSize();
    return this.produtosFiltrados().slice(inicio, inicio + this.pageSize());
  });

  constructor() {
    this.carregar();
  }

  carregar(): void {
    this.produtosService
      .list()
      .pipe(
        catchError((error) => {
          console.log(error);
          this.onError('Erro ao carregar produtos.', '');
          return of([] as Produto[]);
        })
      )
      .subscribe((lista) => {
        this.produtos.set(lista);
        this.carregando.set(false);
      });
  }

  // Remove acentos e ignora maiúsculas/minúsculas na busca
  private normalizar(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  private paraNumero(valor: string): number | null {
    if (valor.trim() === '') return null;
    const n = Number(valor);
    return Number.isNaN(n) ? null : n;
  }

  onBusca(valor: string): void {
    this.busca.set(valor);
    this.pageIndex.set(0);
  }

  onPrecoMin(valor: string): void {
    this.precoMin.set(this.paraNumero(valor));
    this.pageIndex.set(0);
  }

  onPrecoMax(valor: string): void {
    this.precoMax.set(this.paraNumero(valor));
    this.pageIndex.set(0);
  }

  limparFiltros(): void {
    this.busca.set('');
    this.precoMin.set(null);
    this.precoMax.set(null);
    this.pageIndex.set(0);
  }

  onPage(evento: PageEvent): void {
    this.pageIndex.set(evento.pageIndex);
    this.pageSize.set(evento.pageSize);
  }

  onAdd(): void {
    this.router.navigate(['new'], { relativeTo: this.activatedRoute });
  }

  onEdit(id: number): void {
    this.router.navigate([id.toString() + '/edit'], {
      relativeTo: this.activatedRoute,
    });
  }

  onDelete(id: number): void {
    const produto = this.produtos().find((p) => Number(p.id) === Number(id));

    this.dialog
      .open(ConfirmDialog, {
        width: '400px',
        data: {
          titulo: 'Excluir item',
          mensagem: `Deseja realmente excluir "${produto?.nome ?? 'este item'}"? Essa ação não pode ser desfeita.`,
          textoConfirmar: 'Excluir',
          textoCancelar: 'Cancelar',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => this.produtosService.delete(id))
      )
      .subscribe({
        next: () => {
          this.produtos.update((lista) =>
            lista.filter((item) => Number(item.id) !== Number(id))
          );
          this.ajustarPagina();
          this.onSucess();
        },
        error: (e) => {
          console.error('Erro ao excluir:', e);
          this.onError('Erro ao excluir produto.', '');
        },
      });
  }

  // Se a última página ficou vazia após excluir, volta uma página
  private ajustarPagina(): void {
    const totalPaginas = Math.max(
      1,
      Math.ceil(this.produtosFiltrados().length / this.pageSize())
    );
    if (this.pageIndex() >= totalPaginas) {
      this.pageIndex.set(totalPaginas - 1);
    }
  }

  onSucess(): void {
    this.snackBar.open('Item removido com sucesso!', '', { duration: 2000 });
  }

  onError(errorMessage: string, action: string): void {
    this.snackBar.open(errorMessage, action, { duration: 3000 });
  }
}