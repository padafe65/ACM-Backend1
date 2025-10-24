import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { PersonajesService } from './personajes.service';
import { CreatePersonajeDto } from './dto/create-personaje.dto';
import { UpdatePersonajeDto } from './dto/update-personaje.dto';
import { Personaje } from './interface/personaje.interface';

//import { get } from 'axios';

@Controller('personajes')
export class PersonajesController {
  constructor(private readonly personajesService: PersonajesService) {}

  @Get()
  findAll(@Query('limit') limit = 10, @Query('offset') offset = 0) {
    return this.personajesService.findAll(Number(limit), Number(offset));
  }

  @Get(':id')
  findById(@Param('id') id: number) {
    return this.personajesService.findById(Number(id));
  }

  @Post('crear-personaje')
  @UsePipes(ValidationPipe)
  create(@Body() dto: CreatePersonajeDto) {
    return this.personajesService.create(dto);
  }

  @Get('buscar/:term')
  getPersonajeByTerm(@Param('term') term: string) {
    return this.personajesService.findOneByTerm(term);
    //console.log('Termino de búsqueda:', term);
  }

  @Post('buscar')
  buscarPorObjeto(@Body() term: Partial<Personaje>) {
    return this.personajesService.findOneByTerm(term);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: string,
    @Body() dto: UpdatePersonajeDto,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.personajesService.update(id, dto);
  }

  @Delete(':id')
  removePersonaje(@Param('id') id: string) {
    return this.personajesService.removePersonaje(id);
  }
}
