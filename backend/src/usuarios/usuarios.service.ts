import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.usuario.findMany();
  }

  create(createUsuarioDto: CreateUsuarioDto) {
    return this.prisma.usuario.create({
      data: {
        nombres: createUsuarioDto.nombres,
        apellidos: createUsuarioDto.apellidos,
        dni: Number(createUsuarioDto.dni),
        correo: createUsuarioDto.correo,
      },
    });
  }

  update(id: number, updateUsuarioDto: CreateUsuarioDto) {
    return this.prisma.usuario.update({
      where: { id },
      data: {
        nombres: updateUsuarioDto.nombres,
        apellidos: updateUsuarioDto.apellidos,
        dni: Number(updateUsuarioDto.dni),
        correo: updateUsuarioDto.correo,
      },
    });
  }
}
