// 1. Interfaz para la calificación (rating)
export interface Rating {
  average: number | null; // El requisito es manejar el 'null'
}

// 2. Interfaz para la imagen (imagen)
export interface Image {
  medium: string;
  original: string;
}

// 3. Interfaz para la serie (show)
export interface Show {
  id: number;
  url: string;
  name: string;
  type: string;
  language: string;
  genres: string[];
  status: string;
  runtime: number;
  premiered: string; // "YYYY-MM-DD" - Requerido para extraer el año
  officialSite: string;
  rating: Rating;
  image: Image | null; // La imagen puede ser null
  summary: string;
}

// 4. Interfaz para la respuesta principal de búsqueda (el objeto raíz)
export interface SearchResult {
  score: number;
  show: Show; // Aquí está el objeto clave de la serie
}

// 5. Interfaz para la Watchlist (RESTRICCIÓN CRÍTICA del examen)
export interface WatchlistItem {
  serie_id: number;
  titulo_formateado: string; // Nombre + Año (manipulación de string)
  es_top: boolean; // True si Rating >= 8
}

