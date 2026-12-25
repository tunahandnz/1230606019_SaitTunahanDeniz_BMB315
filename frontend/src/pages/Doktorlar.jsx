import { useEffect, useState } from 'react';
import api from '../api';

export default function Doktorlar() {
  const [doktorlar, setDoktorlar] = useState([]);
  const [poliklinikler, setPoliklinikler] = useState([]);
  const [search, setSearch] = useState('');
  const [poliklinikId, setPoliklinikId] = useState('');
  const [page, setPage] = useState(1);
  const [toplamSayfa, setToplamSayfa] = useState(1);

  useEffect(() => {
    api.get('/poliklinikler?limit=50').then((res) => setPoliklinikler(res.data.veri || []));
  }, []);

  useEffect(() => {
    const params = { page, limit: 5 };
    if (search) params.search = search;
    if (poliklinikId) params.poliklinikId = poliklinikId;
    api.get('/doktorlar', { params }).then((res) => {
      setDoktorlar(res.data.veri || []);
      setToplamSayfa(res.data.toplamSayfa || 1);
    });
  }, [search, poliklinikId, page]);

  return (
    <div style={{ maxWidth: 800, margin: '20px auto' }}>
      <h2>Doktorlar ve Poliklinikler</h2>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <input placeholder="Doktor veya uzmanlik ara..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select value={poliklinikId} onChange={(e) => { setPoliklinikId(e.target.value); setPage(1); }}>
          <option value="">Tum Poliklinikler</option>
          {poliklinikler.map((p) => <option key={p.id} value={p.id}>{p.ad}</option>)}
        </select>
      </div>
      {doktorlar.length === 0 ? (
        <p>Gosterilecek doktor bulunamadi.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>ID</th><th>Ad Soyad</th><th>Uzmanlik</th><th>Poliklinik</th></tr>
          </thead>
          <tbody>
            {doktorlar.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.ad} {d.soyad}</td>
                <td>{d.uzmanlik}</td>
                <td>{d.poliklinik?.ad || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div style={{ display: 'flex', gap: 10, marginTop: 15, alignItems: 'center' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Onceki</button>
        <span>Sayfa {page} / {toplamSayfa || 1}</span>
        <button disabled={page >= toplamSayfa} onClick={() => setPage(page + 1)}>Sonraki</button>
      </div>
    </div>
  );
}
