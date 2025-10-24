/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import axios from 'axios';
import { Personaje } from './interface/personaje.interface';
import { CreatePersonajeDto } from './dto/create-personaje.dto';
import { UpdatePersonajeDto } from './dto/update-personaje.dto';

interface RickAndMortyAPIResponse {
  info: {
    count: number;
    pages: number;
    next: string;
    prev: string | null;
  };
  results: Personaje[];
}

@Injectable()
export class PersonajesService {
  private readonly apiUrl = 'https://rickandmortyapi.com/api/character';
  private personajes: Personaje[] = [];

  async findAll(limit = 10, offset = 0): Promise<Personaje[]> {
    try {
      const page = Math.floor(offset / limit) + 1;
      const response = await axios.get<RickAndMortyAPIResponse>(
        `${this.apiUrl}?page=${page}`,
      );
      this.personajes = response.data.results;

      console.log('✅ Página solicitada:', page);
      return response.data.results.slice(0, limit);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('❌ Error de Axios al llamar la API:');
        console.error('URL:', error.config?.url);
        console.error('Status:', error.response?.status);
        console.error('Data:', error.response?.data);

        if (error.response?.status === 404 || error.response?.status === 500) {
          throw new NotFoundException('Página no encontrada en la API externa');
        }
      } else {
        console.error('❌ Error desconocido:', (error as Error).message);
      }

      throw new BadRequestException('Error al obtener los personajes');
    }
  }

  async findById(id: number): Promise<Personaje> {
    try {
      const response = await axios.get<Personaje>(`${this.apiUrl}/${id}`);
      return response.data;
    } catch {
      throw new NotFoundException(`No se encontró el personaje con ID ${id}`);
    }
  }

  /**
   * 🔍 Busca un personaje según un término (string, número o un objeto parcial)
   */
  findOneByTerm(term: string | Partial<Personaje>) {
    let personaje: Personaje | undefined;

    // 🧩 Caso 1: Si el término es un string
    if (typeof term === 'string') {
      if (!isNaN(Number(term))) {
        console.log('➡️ Búsqueda por ID:', term);
        personaje = this.personajes.find((p) => p.id === Number(term));
      } else {
        console.log('➡️ Búsqueda por nombre:', term);
        personaje = this.personajes.find(
          (p) => p.name.toLowerCase() === term.toLowerCase(),
        );
      }
    }

    // 🧩 Caso 2: Si el término es un objeto parcial (ej: { gender: 'Male' })
    else if (typeof term === 'object' && term !== null) {
      console.log('➡️ Búsqueda por objeto:', term);

      personaje = this.personajes.find((p) => {
        return Object.entries(term).every(([key, value]) => {
          const typedKey = key as keyof Personaje;
          const personajeValue = p[typedKey];

          // 🔒 Si alguno de los valores es objeto o arreglo, se comparan como JSON
          if (
            (typeof personajeValue === 'object' && personajeValue !== null) ||
            (typeof value === 'object' && value !== null)
          ) {
            return JSON.stringify(personajeValue) === JSON.stringify(value);
          }

          // 🔤 Comparación normal para strings o números
          return (
            String(personajeValue).toLowerCase() === String(value).toLowerCase()
          );
        });
      });
    }

    // 🧩 Resultado final
    if (personaje) {
      console.log('✅ Personaje encontrado:', personaje);
      return personaje;
    }

    console.warn('⚠️ Personaje no encontrado con el término:', term);
    return { message: 'Búsqueda no encontrada', termino: term };
  }

  findOneById(id: string) {
    let personajeBuscado;
    if (isNaN(Number(id))) {
      throw new BadRequestException('El término debe ser un número válido');
    }
    if (!isNaN(Number(id))) {
      personajeBuscado = this.personajes.find((p) => p.id === Number(id));
      console.log(
        'Personaje antes de actualizar o eliminar:',
        personajeBuscado,
      );
    }
    if (!personajeBuscado) {
      throw new NotFoundException(
        'Personaje no encontrado para actualizar o eliminar',
      );
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return personajeBuscado;
  }

  create(personajeDto: CreatePersonajeDto): Personaje {
    const nuevoPersonaje: Personaje = {
      id: Date.now(),
      ...personajeDto,
      url: 'https://rickandmortyapi.com/api/character/custom',
      created: new Date().toISOString(),
    };
    return nuevoPersonaje;
  }

  update(id: string, updateDto: UpdatePersonajeDto) {
    let personajeDB;
    personajeDB = this.findOneById(id);
    console.log('Personaje antes de actualizar:', personajeDB);
    if (!personajeDB) {
      throw new NotFoundException('Personaje no encontrado para actualizar');
    }
    this.personajes = this.personajes.map((per) => {
      if (Number(per.id) === Number(id)) {
        personajeDB = { ...per, ...updateDto };
        console.log(
          'Personaje dentro del map después de actualizar:',
          personajeDB,
        );
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return personajeDB;
      }
      return per;
    });
    console.log('Personaje después de actualizar:', personajeDB);
    console.log('Datos actualizados:', updateDto);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return personajeDB;
  }

  async removePersonaje(id: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const personajeBorrado = await this.findOneById(id);
    this.personajes.splice(this.personajes.indexOf(personajeBorrado), 1);
    console.log('Personaje eliminado:', personajeBorrado);
    return { message: `Personaje con ID ${id} eliminado (simulado)` };
  }
}
