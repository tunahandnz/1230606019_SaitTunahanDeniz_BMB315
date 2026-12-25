import { useEffect, useState } from 'react';
import api from '../api';

export default function Randevular() {
  const [randevular, setRandevular] = useState([]);
  const [doktorlar, setDoktorlar] = useState([]);
  const [doktorId, setDoktorId] = useState('');
  const [tarih, setTarih] = useState('');
  const [notlar, setNotlar] = useState('');
  const [durumFiltre, setDurumFiltre] = useState('');
  const [mesaj, setMesaj] = useState('');

  const verileriGetir = async () => {
    const params = { limit: 20 };
    if (durumFiltre) params.durum = durumFiltre;
    const res = await api.get('/randevular', { params });
    setRandevular(res.data.veri || []);
  };

  useEffect(() => {
    api.get('/doktorlar?limit=50').then((res) => setDoktorlar(res.data.veri || []));
  }, []);

  useEffect(() => {
    verileriGetir();
  }, [durumFiltre]);

  const randevuEkle = async (e) => {
    e.preventDefault();
    setMesaj('');
    try {
      await api.post('/randevular', { doktorId: Number(doktorId), tarih, notlar });
      setDoktorId(''); setTarih(''); setNotlar('');
      setMesaj('Randevu olusturuldu.');
      verileriGetir();
    } catch (err) {
      setMesaj(err.response?.data?.mesaj || 'Randevu olusturulamadi.');
    }
  };

  const durumGuncelle = async (id, yeniDurum) => {
    await api.put(`/randevular/${id}`, { durum: yeniDurum });
    verileriGetir();
  };

  const randevuSil = async (id) => {
    await api.delete(`/randevular/${id}`);
    verileriGetir();
  };

  return (
    <div style={{ maxWidth: 850, margin: '20px auto' }}>
      <h2>Randevularim</h2>
      <form onSubmit={randevuEkle} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        <select value={doktorId} onChange={(e) => setDoktorId(e.target.value)} required>
          <option value="">Doktor Secin</option>
          {doktorlar.map((d) => <option key={d.id} value={d.id}>{d.ad} {d.soyad} ({d.uzmanlik})</option>)}
        </select>
        <input type="datetime-local" value={tarih} onChange={(e) => setTarih(e.target.value)} required />
        <input placeholder="Not (opsiyonel)" value={notlar} onChange={(e) => setNotlar(e.target.value)} />
        <button type="submit">Randevu Al</button>
      </form>
      {mesaj && <p>{mesaj}</p>}
      <div style={{ marginBottom: 15 }}>
        <label>Duruma gore filtrele: </label>
        <select value={durumFiltre} onChange={(e) => setDurumFiltre(e.target.value)}>
          <option value="">Tumu</option>
          <option value="bekliyor">Bekliyor</option>
          <option value="onaylandi">Onaylandi</option>
          <option value="iptal">Iptal</option>
        </select>
      </div>
      {randevular.length === 0 ? (
        <p>Henuz randevunuz bulunmuyor.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>ID</th><th>Doktor</th><th>Tarih</th><th>Durum</th><th>Not</th><th>Islemler</th></tr>
          </thead>
          <tbody>
            {randevular.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.doktor ? `${r.doktor.ad} ${r.doktor.soyad}` : '-'}</td>
                <td>{new Date(r.tarih).toLocaleString('tr-TR')}</td>
                <td>{r.durum}</td>
                <td>{r.notlar || '-'}</td>
                <td style={{ display: 'flex', gap: 5 }}>
                  <button onClick={() => durumGuncelle(r.id, 'iptal')}>Iptal Et</button>
                  <button onClick={() => randevuSil(r.id)}>Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
