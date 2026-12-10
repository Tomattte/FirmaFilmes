import { Routes } from '@angular/router';

export const routes: Routes = [{
    path: "produtos",
    loadComponent: () =>
        import('./produtos/lista-produtos/lista-produtos').then(
            (m) => m.ListaProdutos
        ),
    },
    {
    path: 'produtos/new',
    loadComponent: () =>
      import('./produtos/form-produtos/form-produtos').then(
        (m) => m.FormProdutos
      ),
    },
    {
    path: 'produtos/:id/edit',
    loadComponent: () =>
      import('./produtos/form-edit-produto/form-edit-produto').then(
        (m) => m.FormEditProduto
      ),
    },
];
