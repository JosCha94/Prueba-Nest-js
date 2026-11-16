import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UsuariosService } from './usuarios.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';

describe('UsuariosService', () => {
  let service: UsuariosService;

  const prisma = {
    usuario: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuariosService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<UsuariosService>(UsuariosService);
    vi.clearAllMocks();
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('findAll debe devolver todos los usuarios', async () => {
    const usuarios = [
      {
        id: 1,
        nombres: 'Ana',
        apellidos: 'Pérez',
        dni: 12345678,
        correo: 'ana@test.com',
      },
    ];
    prisma.usuario.findMany.mockResolvedValue(usuarios);

    await expect(service.findAll()).resolves.toEqual(usuarios);
    expect(prisma.usuario.findMany).toHaveBeenCalledTimes(1);
  });

  it('create debe registrar un usuario', async () => {
    const dto: CreateUsuarioDto = {
      nombres: 'Luis',
      apellidos: 'Gómez',
      dni: 87654321,
      correo: 'luis@test.com',
    };
    const created = { id: 2, ...dto };
    prisma.usuario.create.mockResolvedValue(created);

    await expect(service.create(dto)).resolves.toEqual(created);
    expect(prisma.usuario.create).toHaveBeenCalledWith({
      data: {
        nombres: dto.nombres,
        apellidos: dto.apellidos,
        dni: 87654321,
        correo: dto.correo,
      },
    });
  });

  it('update debe modificar un usuario existente', async () => {
    const dto: CreateUsuarioDto = {
      nombres: 'Luis Alberto',
      apellidos: 'Gómez',
      dni: 87654321,
      correo: 'luis.alberto@test.com',
    };
    const updated = { id: 2, ...dto };
    prisma.usuario.update.mockResolvedValue(updated);

    await expect(service.update(2, dto)).resolves.toEqual(updated);
    expect(prisma.usuario.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: {
        nombres: dto.nombres,
        apellidos: dto.apellidos,
        dni: 87654321,
        correo: dto.correo,
      },
    });
  });
});
