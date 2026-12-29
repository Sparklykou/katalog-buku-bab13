import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrismaService = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should register a new user with hashed password', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);
    mockPrismaService.user.create.mockImplementation(async ({ data }) => ({
      id: 1,
      nama: data.nama,
      email: data.email,
      createdAt: new Date('2026-12-14T00:00:00Z'),
    }));

    const result = await service.register({
      nama: 'Budi',
      email: 'Budi@Example.com',
      password: 'password123',
    });

    expect(result.message).toBe('Registrasi berhasil');
    expect(result.user.email).toBe('budi@example.com');
    const createCall = mockPrismaService.user.create.mock.calls[0][0];
    expect(createCall.data.password).not.toBe('password123');
    expect(
      await bcrypt.compare('password123', createCall.data.password),
    ).toBe(true);
  });

  it('should throw ConflictException when registering duplicate email', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'budi@example.com',
    });

    await expect(
      service.register({
        nama: 'Budi',
        email: 'budi@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should return access_token on valid login', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 1,
      nama: 'Budi',
      email: 'budi@example.com',
      password: hashedPassword,
    });
    mockJwtService.signAsync.mockResolvedValue('signed-jwt-token');

    const result = await service.login({
      email: 'budi@example.com',
      password: 'password123',
    });

    expect(result.access_token).toBe('signed-jwt-token');
    expect(result.user).toEqual({
      id: 1,
      nama: 'Budi',
      email: 'budi@example.com',
    });
    expect(mockJwtService.signAsync).toHaveBeenCalledWith({
      sub: 1,
      email: 'budi@example.com',
    });
  });

  it('should throw UnauthorizedException when password is wrong', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 1,
      nama: 'Budi',
      email: 'budi@example.com',
      password: hashedPassword,
    });

    await expect(
      service.login({
        email: 'budi@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when email is not found', async () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({
        email: 'unknown@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
