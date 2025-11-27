import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchResult } from '../interfaces/tvmaze';

@Injectable({
  providedIn: 'root'
})
export class TvMazeService {
  // Inyección del HttpClient (patrón moderno)
  private http = inject(HttpClient);
  private apiUrl = 'https://api.tvmaze.com/search/shows?q=';

  /**
   * Busca series en la API de TVMaze según un término de búsqueda.
   * @param query El término a buscar (una letra, ej: 'a', 'z').
   * @returns Un Observable con un array de SearchResult.
   */
  searchShows(query: string): Observable<SearchResult[]> {
    // Retorna la URL completa: https://api.tvmaze.com/search/shows?q=QUERY
    return this.http.get<SearchResult[]>(`${this.apiUrl}${query}`);
  }
}
