import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { Book } from './entities/book.entity.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Book[]> {
    return this.prisma.book.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException(`Buku dengan ID ${id} tidak ditemukan`);
    }

    return book;
  }

  async getStats(): Promise<{
    totalBuku: number;
    bukuTersedia: number;
    bukuDipinjam: number;
  }> {
    const [totalBuku, bukuTersedia, bukuDipinjam] = await Promise.all([
      this.prisma.book.count(),
      this.prisma.book.count({ where: { tersedia: true } }),
      this.prisma.book.count({ where: { tersedia: false } }),
    ]);

    return {
      totalBuku,
      bukuTersedia,
      bukuDipinjam,
    };
  }

  async create(createBookDto: CreateBookDto): Promise<Book> {
    const judul = createBookDto.judul.trim();
    const penulis = createBookDto.penulis.trim();

    const existingBook = await this.prisma.book.findFirst({
      where: {
        judul: { equals: judul, mode: 'insensitive' },
        penulis: { equals: penulis, mode: 'insensitive' },
      },
    });

    if (existingBook) {
      throw new ConflictException(
        `Buku dengan judul "${createBookDto.judul}" oleh penulis "${createBookDto.penulis}" sudah terdaftar`,
      );
    }

    return this.prisma.book.create({
      data: {
        judul,
        penulis,
        penerbit: createBookDto.penerbit.trim(),
        tahunTerbit: createBookDto.tahunTerbit,
        kategori: createBookDto.kategori.trim(),
        ...(createBookDto.deskripsi !== undefined && {
          deskripsi: createBookDto.deskripsi.trim() || null,
        }),
        tersedia: createBookDto.tersedia ?? true,
      },
    });
  }

  async update(id: number, updateBookDto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);

    if (updateBookDto.judul || updateBookDto.penulis) {
      const nextJudul = (updateBookDto.judul ?? book.judul).trim();
      const nextPenulis = (updateBookDto.penulis ?? book.penulis).trim();

      const existingBook = await this.prisma.book.findFirst({
        where: {
          id: { not: id },
          judul: { equals: nextJudul, mode: 'insensitive' },
          penulis: { equals: nextPenulis, mode: 'insensitive' },
        },
      });

      if (existingBook) {
        throw new ConflictException(
          'Buku dengan judul dan penulis tersebut sudah ada',
        );
      }
    }

    return this.prisma.book.update({
      where: { id },
      data: {
        ...(updateBookDto.judul !== undefined && {
          judul: updateBookDto.judul.trim(),
        }),
        ...(updateBookDto.penulis !== undefined && {
          penulis: updateBookDto.penulis.trim(),
        }),
        ...(updateBookDto.penerbit !== undefined && {
          penerbit: updateBookDto.penerbit.trim(),
        }),
        ...(updateBookDto.tahunTerbit !== undefined && {
          tahunTerbit: updateBookDto.tahunTerbit,
        }),
        ...(updateBookDto.kategori !== undefined && {
          kategori: updateBookDto.kategori.trim(),
        }),
        ...(updateBookDto.deskripsi !== undefined && {
          deskripsi: updateBookDto.deskripsi.trim() || null,
        }),
        ...(updateBookDto.tersedia !== undefined &&
          updateBookDto.tersedia !== null && {
            tersedia: updateBookDto.tersedia,
          }),
      },
    });
  }

  async remove(id: number): Promise<{ message: string; deletedBook: Book }> {
    await this.findOne(id);

    const deletedBook = await this.prisma.book.delete({
      where: { id },
    });

    return {
      message: `Buku dengan ID ${id} berhasil dihapus`,
      deletedBook,
    };
  }
}
