import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http'
import { first, Observable, tap } from 'rxjs';

import { Produto } from '../model/produto';

@Service()

export class Produtos {
  private httpClient = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/produtos';

  list(): Observable<Produto[]> {
    return this.httpClient.get<Produto[]>(this.API_URL).pipe(
      first(),
      tap((p) => console.log(p))
    );
  }

  create(p: Partial<Produto>) {
    return this.httpClient.post<Produto>(this.API_URL, p);
  }

  delete(id: number) {
    return this.httpClient.delete(`${this.API_URL}/${id}`);
  }

  update(id: number, p: Produto): Observable<Produto> {
    return this.httpClient.put<Produto>(`${this.API_URL}/${id}`, p);
  }

  getOne(id: number): Observable<Produto> {
    return this.httpClient.get<Produto>(`${this.API_URL}/${id}`);
  }
}