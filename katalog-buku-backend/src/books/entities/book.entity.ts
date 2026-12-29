export class Book {
  id: number;
  judul: string;
  penulis: string;
  penerbit: string;
  tahunTerbit: number;
  kategori: string;
  deskripsi?: string | null;
  tersedia: boolean;
}
