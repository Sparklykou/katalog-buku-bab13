
import { useState } from 'react'
import './App.css'

function Header() {
  return (
    <header>
      <h1>📚 Katalog Buku</h1>
      <p>Daftar buku favoritku</p>
    </header>
  )
}

function Ringkasan({ jumlah }) {
  return <h3>Total Buku: {jumlah}</h3>
}

function FormBuku({ tambahBuku }) {
  const [judul, setJudul] = useState('')
  const [penulis, setPenulis] = useState('')

  function handleSubmit(e) {
    e.preventDefault()

    if (judul.trim() === '' || penulis.trim() === '') {
      alert('Judul dan penulis harus diisi!')
      return
    }

    tambahBuku({
      id: Date.now(),
      judul: judul,
      penulis: penulis
    })

    setJudul('')
    setPenulis('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={judul}
        onChange={(e) => setJudul(e.target.value)}
        placeholder="Judul buku"
      />
      <input
        value={penulis}
        onChange={(e) => setPenulis(e.target.value)}
        placeholder="Nama penulis"
      />
      <button type="submit">Tambah Buku</button>
    </form>
  )
}

function KartuBuku({ buku }) {
  return (
    <div className="kartu">
      <h3>{buku.judul}</h3>
      <p>Penulis: {buku.penulis}</p>
    </div>
  )
}

function DaftarBuku({ buku }) {
  if (buku.length === 0) {
    return <p>Belum ada data Buku.</p>
  }

  return (
    <div className="daftar">
      {buku.map((item) => (
        <KartuBuku key={item.id} buku={item} />
      ))}
    </div>
  )
}

function App() {
  const [buku, setBuku] = useState([
    { id: 1, judul: 'Laut Bercerita', penulis: 'Leila S. Chudori' },
    { id: 2, judul: 'Bumi', penulis: 'Tere Liye' }
  ])

  function tambahBuku(bukuBaru) {
    setBuku([...buku, bukuBaru])
  }

  return (
    <main>
      <Header />
      <Ringkasan jumlah={buku.length} />
      <FormBuku tambahBuku={tambahBuku} />
      <DaftarBuku buku={buku} />
    </main>
  )
}

export default App