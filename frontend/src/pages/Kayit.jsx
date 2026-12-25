import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Kayit() {
  const [form, setForm] = useState({ ad: '', soyad: '', email: '', sifre: '', telefon: '' });
  const [hata, setHata] = useState('');
  const { kayitOl } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    try {
      await kayitOl(form);
      navigate('/giris');
    } catch (err) {
      setHata(err.response?.data?.mesaj || err.response?.data?.hatalar?.[0]?.msg || 'Kayit sirasinda hata olustu.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto' }}>
      <h2>Kayit Ol</h2>
      {hata && <p style={{ color: 'red' }}>{hata}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input name="ad" placeholder="Ad" value={form.ad} onChange={handleChange} required />
        <input name="soyad" placeholder="Soyad" value={form.soyad} onChange={handleChange} required />
        <input name="email" type="email" placeholder="E-posta" value={form.email} onChange={handleChange} required />
        <input name="telefon" placeholder="Telefon (opsiyonel)" value={form.telefon} onChange={handleChange} />
        <input name="sifre" type="password" placeholder="Sifre (en az 6 karakter)" value={form.sifre} onChange={handleChange} required minLength={6} />
        <button type="submit">Kayit Ol</button>
      </form>
      <p>Zaten hesabin var mi? <Link to="/giris">Giris Yap</Link></p>
    </div>
  );
}
