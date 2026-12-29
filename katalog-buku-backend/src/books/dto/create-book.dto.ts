import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul tidak boleh kosong' })
  @MinLength(2, { message: 'Judul minimal harus 2 karakter' })
  judul: string;

  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis tidak boleh kosong' })
  @MinLength(2, { message: 'Penulis minimal harus 2 karakter' })
  penulis: string;

  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit tidak boleh kosong' })
  penerbit: string;

  @IsNumber({}, { message: 'Tahun terbit harus berupa angka' })
  tahunTerbit: number;

  @IsString({ message: 'Kategori harus berupa teks' })
  @IsNotEmpty({ message: 'Kategori tidak boleh kosong' })
  kategori: string;

  @IsString({ message: 'Deskripsi harus berupa teks' })
  @MaxLength(2000, { message: 'Deskripsi maksimal 2000 karakter' })
  @IsOptional()
  deskripsi?: string;

  @IsBoolean({ message: 'Tersedia harus berupa boolean (true/false)' })
  @IsOptional()
  tersedia?: boolean;
}
