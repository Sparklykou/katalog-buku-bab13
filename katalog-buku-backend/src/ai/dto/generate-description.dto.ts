import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class GenerateDescriptionDto {
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul tidak boleh kosong' })
  @MinLength(2, { message: 'Judul minimal harus 2 karakter' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul: string;

  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis tidak boleh kosong' })
  @MinLength(2, { message: 'Penulis minimal harus 2 karakter' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis: string;

  @IsString({ message: 'Informasi singkat buku harus berupa teks' })
  @IsNotEmpty({ message: 'Informasi singkat buku tidak boleh kosong' })
  @MinLength(10, {
    message: 'Informasi singkat buku minimal harus 10 karakter',
  })
  @MaxLength(1000, {
    message: 'Informasi singkat buku maksimal 1000 karakter',
  })
  infoSingkat: string;
}
