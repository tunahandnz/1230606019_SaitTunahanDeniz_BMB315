import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Giris from './pages/Giris';
import Kayit from './pages/Kayit';
import Doktorlar from './pages/Doktorlar';
import Randevular from './pages/Randevular';

function KorumaliRota({ children }) {
  const { kullanici } = useAuth();
  return kullanici ? children : <Navigate to="/giris" replace />;
}

function Navbar() {
  const { kullanici, cikisYap } = useAuth();
  return (
    <nav style={{ display: 'flex', gap: 15, padding: 12, borderBottom: '1px solid #ccc' }}>
      <Link to="/doktorlar">Doktorlar</Link>
      {kullanici ? (
        <>
          <Link to="/randevular">Randevularim</Link>
          <span style={{ marginLeft: 'auto' }}>{kullanici.ad} {kullanici.soyad} ({kullanici.rol})</span>
          <button onClick={cikisYap}>Cikis Yap</button>
        </>
      ) : (
        <>
          <Link to="/giris" style={{ marginLeft: 'auto' }}>Giris Yap</Link>
          <Link to="/kayit">Kayit Ol</Link>
        </>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/doktorlar" replace />} />
          <Route path="/giris" element={<Giris />} />
          <Route path="/kayit" element={<Kayit />} />
          <Route path="/doktorlar" element={<Doktorlar />} />
          <Route path="/randevular" element={<KorumaliRota><Randevular /></KorumaliRota>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
