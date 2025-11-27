import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Necesario para el ngModel del buscador
import { TvMazeService } from '../../services/tvmaze';
import { SearchResult, WatchlistItem, Show } from '../../interfaces/tvmaze';

@Component({
  selector: 'app-guia-tv',
  standalone: true,
  // IMPORTAR FormsModule para la caja de texto del buscador!
  imports: [CommonModule, FormsModule],
  templateUrl: 'home.html',
  styleUrl: 'home.css'
})
export class GuiaTvComponent implements OnInit {
  // Inyecciones
  private tvMazeService = inject(TvMazeService);

  // Variables de la vista
  searchQuery: string = 'a'; // Valor inicial del buscador (requisito: "a")
  searchResults: SearchResult[] = [];

  // Watchlist: Arreglo que maneja el estado de las series guardadas en LocalStorage
  watchlist: WatchlistItem[] = [];

  // Clave para LocalStorage (Buena práctica: usar una constante)
  private readonly WATCHLIST_KEY = 'mi_watchlist';

  ngOnInit(): void {
    // Cargar la Watchlist desde LocalStorage al iniciar
    this.loadWatchlist();

    // Ejecutar la búsqueda inicial (el requisito pide que empiece con 'a')
    this.searchShows();
  }

  // Carga la lista de seguimiento desde LocalStorage
  loadWatchlist(): void {
    const data = localStorage.getItem(this.WATCHLIST_KEY);
    if (data) {
      try {
        this.watchlist = JSON.parse(data);
      } catch (e) {
        console.error("Error al parsear la Watchlist de LocalStorage", e);
        this.watchlist = [];
      }
    }
  }

  // Guarda la lista de seguimiento en LocalStorage
  saveWatchlist(): void {
    localStorage.setItem(this.WATCHLIST_KEY, JSON.stringify(this.watchlist));
  }

  // ----------------------------------------------------
  // LÓGICA DEL CONSUMO DE API
  // ----------------------------------------------------

  searchShows(): void {
    if (!this.searchQuery.trim()) {
      this.searchResults = [];
      return;
    }

    this.tvMazeService.searchShows(this.searchQuery).subscribe({
      next: (data) => {
        this.searchResults = data;
        console.log('Resultados cargados:', data);
      },
      error: (err) => {
        console.error('Error al buscar series:', err);
        this.searchResults = [];
      }
    });
  }

  // ----------------------------------------------------
  // LÓGICA DE LA WATCHLIST
  // ----------------------------------------------------

  /** Verifica si una serie ya está en la Watchlist por su ID */
  isInWatchlist(showId: number): boolean {
    return this.watchlist.some(item => item.serie_id === showId);
  }

  /**
   * Añade o elimina una serie de la Watchlist (Lógica Toggle)
   * @param show El objeto de la serie de la API
   */
  toggleWatchlist(show: Show): void {
    const id = show.id;
    const isCurrentlyWatching = this.isInWatchlist(id);

    if (isCurrentlyWatching) {
      // 1. Eliminar de la lista
      this.watchlist = this.watchlist.filter(item => item.serie_id !== id);
      console.log(`Serie ${show.name} eliminada de la Watchlist.`);
    } else {
      // 2. Añadir a la lista con la estructura requerida (Transformación de Datos)

      // a) Extraer el año
      const year = show.premiered ? `(${show.premiered.substring(0, 4)})` : '';

      // b) Calcular si es TOP (Rating >= 8.0)
      const rating = show.rating.average;
      const isTop = rating !== null && rating >= 8.0;

      const newItem: WatchlistItem = {
        serie_id: id,
        titulo_formateado: `${show.name} ${year}`,
        es_top: isTop
      };

      this.watchlist = [...this.watchlist, newItem];
      console.log(`Serie ${show.name} añadida a la Watchlist.`, newItem);
    }

    // 3. Guardar el nuevo estado en LocalStorage
    this.saveWatchlist();
  }

  // ----------------------------------------------------
  // HELPERS DE VISTA (Funciones para usar en el HTML)
  // ----------------------------------------------------

  /**
   * Determina el color del borde de la tarjeta según la calificación.
   * Requisito: >= 8.0 es dorado, < 8.0 o null es gris.
   */
  getRatingClass(rating: number | null): string {
    if (rating !== null && rating >= 8.0) {
      return 'card-top-rated'; // Dorado
    }
    return 'card-normal-rated'; // Gris
  }

  /**
   * Formatea el texto de la calificación.
   * Requisito: Manejar el caso null.
   */
  formatRating(rating: number | null): string {
    return rating !== null ? rating.toFixed(1) : 'Sin calificar';
  }

}
