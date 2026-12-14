import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:3000/books'

function Header() {
  return (
    <header>
      <h1>Katalog Buku</h1>
      <p>Daftar buku favoritku</p>
    </header>
  )
}

function Ringkasan({ jumlah }) {
  return (
    <div className="ringkasan-container">
      <div className="ringkasan-box">
        <span>Total Buku:</span>
        <strong>{jumlah}</strong>
      </div>
    </div>
  )
}

function FormBuku({ onSimpanBuku, bukuDiedit, onBatalEdit }) {
  const [judul, setJudul] = useState('')
  const [penulis, setPenulis] = useState('')
  const [penerbit, setPenerbit] = useState('')
  const [tahunTerbit, setTahunTerbit] = useState('')
  const [kategori, setKategori] = useState('')

  useEffect(() => {
    if (bukuDiedit) {
      setJudul(bukuDiedit.judul || '')
      setPenulis(bukuDiedit.penulis || '')
      setPenerbit(bukuDiedit.penerbit || '')
      setTahunTerbit(bukuDiedit.tahunTerbit ? String(bukuDiedit.tahunTerbit) : '')
      setKategori(bukuDiedit.kategori || '')
    } else {
      setJudul('')
      setPenulis('')
      setPenerbit('')
      setTahunTerbit('')
      setKategori('')
    }
  }, [bukuDiedit])

  function handleSubmit(e) {
    e.preventDefault()

    if (
      judul.trim() === '' ||
      penulis.trim() === '' ||
      penerbit.trim() === '' ||
      tahunTerbit.trim() === '' ||
      kategori.trim() === ''
    ) {
      alert('Semua field wajib diisi!')
      return
    }

    const dataBuku = {
      judul: judul.trim(),
      penulis: penulis.trim(),
      penerbit: penerbit.trim(),
      tahunTerbit: Number(tahunTerbit),
      kategori: kategori.trim(),
      tersedia: bukuDiedit ? bukuDiedit.tersedia : true,
    }

    onSimpanBuku(dataBuku)

    if (!bukuDiedit) {
      setJudul('')
      setPenulis('')
      setPenerbit('')
      setTahunTerbit('')
      setKategori('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-buku">
      <h3 className="form-judul">
        {bukuDiedit ? 'Edit Buku' : 'Tambah Buku'}
      </h3>
      <div className="form-grid">
        <div className="form-group form-group-full">
          <label>Judul Buku</label>
          <input
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Masukkan judul buku"
            required
          />
        </div>
        <div className="form-group">
          <label>Nama Penulis</label>
          <input
            value={penulis}
            onChange={(e) => setPenulis(e.target.value)}
            placeholder="Nama penulis"
            required
          />
        </div>
        <div className="form-group">
          <label>Penerbit</label>
          <input
            value={penerbit}
            onChange={(e) => setPenerbit(e.target.value)}
            placeholder="Nama penerbit"
            required
          />
        </div>
        <div className="form-group">
          <label>Tahun Terbit</label>
          <input
            type="number"
            value={tahunTerbit}
            onChange={(e) => setTahunTerbit(e.target.value)}
            placeholder="Contoh: 2024"
            required
          />
        </div>
        <div className="form-group">
          <label>Kategori</label>
          <input
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            placeholder="Contoh: Fiksi, Fantasi, dsb"
            required
          />
        </div>
      </div>
      <div className="form-aksi">
        <button type="submit" className="btn-simpan">
          {bukuDiedit ? 'Simpan Perubahan' : 'Tambah Buku'}
        </button>
        {bukuDiedit && (
          <button
            type="button"
            onClick={onBatalEdit}
            className="btn-batal"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  )
}

function KartuBuku({ buku, onDetail, onEdit, onHapus }) {
  return (
    <div className="kartu">
      <div>
        <div className="kartu-header">
          <h3>{buku.judul}</h3>
          <span className={buku.tersedia ? 'status-badge status-tersedia' : 'status-badge status-habis'}>
            {buku.tersedia ? 'Tersedia' : 'Dipinjam'}
          </span>
        </div>
        <div className="kartu-body">
          <p><strong>Penulis:</strong> {buku.penulis}</p>
          <p><strong>Kategori:</strong> {buku.kategori}</p>
          <p><strong>Tahun:</strong> {buku.tahunTerbit}</p>
        </div>
      </div>

      <div className="kartu-aksi">
        <button
          type="button"
          onClick={() => onDetail(buku.id)}
          className="btn-detail"
        >
          Detail
        </button>
        <button
          type="button"
          onClick={() => onEdit(buku)}
          className="btn-edit"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onHapus(buku.id)}
          className="btn-hapus"
        >
          Hapus
        </button>
      </div>
    </div>
  )
}

function DaftarBuku({ buku, onDetail, onEdit, onHapus }) {
  if (buku.length === 0) {
    return <p className="pesan-kosong">Belum ada data Buku.</p>
  }

  return (
    <div className="daftar">
      {buku.map((item) => (
        <KartuBuku
          key={item.id}
          buku={item}
          onDetail={onDetail}
          onEdit={onEdit}
          onHapus={onHapus}
        />
      ))}
    </div>
  )
}

function ModalDetail({ buku, onClose }) {
  if (!buku) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detail Buku</h2>
          <button type="button" className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="detail-item">
            <span className="detail-label">ID Buku</span>
            <span className="detail-value">#{buku.id}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Judul</span>
            <span className="detail-value">{buku.judul}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Penulis</span>
            <span className="detail-value">{buku.penulis}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Penerbit</span>
            <span className="detail-value">{buku.penerbit}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Tahun Terbit</span>
            <span className="detail-value">{buku.tahunTerbit}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Kategori</span>
            <span className="detail-value">{buku.kategori}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span className={buku.tersedia ? 'status-badge status-tersedia' : 'status-badge status-habis'}>
              {buku.tersedia ? 'Tersedia' : 'Dipinjam'}
            </span>
          </div>
        </div>
        <button type="button" onClick={onClose} className="btn-tutup-modal">
          Tutup
        </button>
      </div>
    </div>
  )
}

function App() {
  const [buku, setBuku] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [bukuDiedit, setBukuDiedit] = useState(null)
  const [detailBuku, setDetailBuku] = useState(null)

  // Mengambil daftar buku dari backend NestJS
  async function ambilDaftarBuku() {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch(API_URL)
      if (!res.ok) {
        throw new Error('Gagal mengambil data buku dari server')
      }
      const data = await res.json()
      setBuku(data)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Terjadi kesalahan saat menghubungi server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    ambilDaftarBuku()
  }, [])

  // Tambah atau Update buku
  async function handleSimpanBuku(dataBuku) {
    try {
      if (bukuDiedit) {
        // PATCH ubah buku
        const res = await fetch(`${API_URL}/${bukuDiedit.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataBuku),
        })

        if (!res.ok) {
          const errData = await res.json()
          const msg = Array.isArray(errData.message)
            ? errData.message.join(', ')
            : errData.message
          alert(`Gagal mengubah buku: ${msg || 'Error'}`)
          return
        }

        setBukuDiedit(null)
      } else {
        // POST tambah buku baru
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataBuku),
        })

        if (!res.ok) {
          const errData = await res.json()
          const msg = Array.isArray(errData.message)
            ? errData.message.join(', ')
            : errData.message
          alert(`Gagal menambah buku: ${msg || 'Error'}`)
          return
        }
      }

      await ambilDaftarBuku()
    } catch (err) {
      console.error(err)
      alert('Terjadi kesalahan saat menyimpan data.')
    }
  }

  // Hapus buku
  async function handleHapusBuku(id) {
    if (!window.confirm('Apakah kamu yakin ingin menghapus buku ini?')) {
      return
    }

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const errData = await res.json()
        alert(`Gagal menghapus buku: ${errData.message || 'Error'}`)
        return
      }

      if (bukuDiedit && bukuDiedit.id === id) {
        setBukuDiedit(null)
      }

      await ambilDaftarBuku()
    } catch (err) {
      console.error(err)
      alert('Terjadi kesalahan saat menghapus data.')
    }
  }

  // Tampilkan detail buku
  async function handleLihatDetail(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`)
      if (!res.ok) {
        throw new Error('Gagal memuat detail buku')
      }
      const data = await res.json()
      setDetailBuku(data)
    } catch (err) {
      console.error(err)
      alert(err.message)
    }
  }

  return (
    <main>
      <Header />
      <Ringkasan jumlah={buku.length} />

      <FormBuku
        onSimpanBuku={handleSimpanBuku}
        bukuDiedit={bukuDiedit}
        onBatalEdit={() => setBukuDiedit(null)}
      />

      {loading && <p className="pesan-loading">Memuat data buku dari server...</p>}
      {error && <p className="pesan-error">{error}</p>}

      {!loading && !error && (
        <DaftarBuku
          buku={buku}
          onDetail={handleLihatDetail}
          onEdit={(item) => {
            setBukuDiedit(item)
            window.scrollTo({ top: 120, behavior: 'smooth' })
          }}
          onHapus={handleHapusBuku}
        />
      )}

      <ModalDetail buku={detailBuku} onClose={() => setDetailBuku(null)} />
    </main>
  )
}

export default App
