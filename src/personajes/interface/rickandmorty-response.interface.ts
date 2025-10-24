import { Personaje } from './personaje.interface';

export interface RickAndMortyAPIResponse {
  info: {
    count: number;
    pages: number;
    next: string;
    prev: string | null;
  };
  results: Personaje[];
}
