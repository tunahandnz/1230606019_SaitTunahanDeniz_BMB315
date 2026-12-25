import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Giris() {
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  const { girisYap } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    try {
      await girisYap(email, sifre);
      navigate('/randevular');
    } catch (err) {
      setHata(err.response?.data?.mesaj || 'Giris basarisiz. Bilgilerinizi kontrol edin.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto' }}>
      <h2>Giris Yap</h2>
      {hata && <p style={{ color: 'red' }}>{hata}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input type="email" placeholder="E-posta" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Sifre" value={sifre} onChange={(e) => setSifre(e.target.value)} required />
        <button type="submit">Giris Yap</button>
      </form>
      <p>Hesabin yok mu? <Link to="/kayit">Kayit Ol</Link></p>
    </div>
  );
}
