import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { BooksService } from './books.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BooksService', () => {
  let service: BooksService;

  const mockPrismaService = {
    book: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  };

  const sampleBook = {
    id: 1,
    judul: 'Laut Bercerita',
    penulis: 'Leila S. Chudori',
    penerbit: 'Kepustakaan Populer Gramedia',
    tahunTerbit: 2017,
    kategori: 'Fiksi',
    tersedia: true,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('should return all books ordered by id', async () => {
    mockPrismaService.book.findMany.mockResolvedValue([sampleBook]);

    const result = await service.findAll();

    expect(result).toEqual([sampleBook]);
    expect(mockPrismaService.book.findMany).toHaveBeenCalledWith({
      orderBy: { id: 'asc' },
    });
  });

  it('should return a book by id', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue(sampleBook);

    const result = await service.findOne(1);

    expect(result).toEqual(sampleBook);
    expect(mockPrismaService.book.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it('should throw NotFoundException when book does not exist', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('should create a new book when not duplicate', async () => {
    mockPrismaService.book.findFirst.mockResolvedValue(null);
    mockPrismaService.book.create.mockResolvedValue(sampleBook);

    const result = await service.create({
      judul: 'Laut Bercerita',
      penulis: 'Leila S. Chudori',
      penerbit: 'Kepustakaan Populer Gramedia',
      tahunTerbit: 2017,
      kategori: 'Fiksi',
    });

    expect(result).toEqual(sampleBook);
    expect(mockPrismaService.book.create).toHaveBeenCalledWith({
      data: {
        judul: 'Laut Bercerita',
        penulis: 'Leila S. Chudori',
        penerbit: 'Kepustakaan Populer Gramedia',
        tahunTerbit: 2017,
        kategori: 'Fiksi',
        tersedia: true,
      },
    });
  });

  it('should throw ConflictException when creating a duplicate book', async () => {
    mockPrismaService.book.findFirst.mockResolvedValue(sampleBook);

    await expect(
      service.create({
        judul: 'Laut Bercerita',
        penulis: 'Leila S. Chudori',
        penerbit: 'Gramedia',
        tahunTerbit: 2017,
        kategori: 'Fiksi',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should update an existing book', async () => {
    const updatedBook = { ...sampleBook, tersedia: false };
    mockPrismaService.book.findUnique.mockResolvedValue(sampleBook);
    mockPrismaService.book.update.mockResolvedValue(updatedBook);

    const result = await service.update(1, { tersedia: false });

    expect(result).toEqual(updatedBook);
    expect(mockPrismaService.book.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { tersedia: false },
    });
  });

  it('should delete an existing book and return confirmation', async () => {
    mockPrismaService.book.findUnique.mockResolvedValue(sampleBook);
    mockPrismaService.book.delete.mockResolvedValue(sampleBook);

    const result = await service.remove(1);

    expect(result).toEqual({
      message: 'Buku dengan ID 1 berhasil dihapus',
      deletedBook: sampleBook,
    });
  });

  it('should return book statistics using count()', async () => {
    mockPrismaService.book.count
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2);

    const result = await service.getStats();

    expect(result).toEqual({
      totalBuku: 5,
      bukuTersedia: 3,
      bukuDipinjam: 2,
    });
  });
});
