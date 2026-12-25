import { createContext, useContext, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [kullanici, setKullanici] = useState(() => {
    const kayitli = localStorage.getItem('kullanici');
    return kayitli ? JSON.parse(kayitli) : null;
  });

  const girisYap = async (email, sifre) => {
    const { data } = await api.post('/auth/login', { email, sifre });
    localStorage.setItem('token', data.token);
    localStorage.setItem('kullanici', JSON.stringify(data.kullanici));
    setKullanici(data.kullanici);
    return data.kullanici;
  };

  const kayitOl = async (formVerisi) => {
    const { data } = await api.post('/auth/register', formVerisi);
    return data;
  };

  const cikisYap = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('kullanici');
    setKullanici(null);
  };

  return (
    <AuthContext.Provider value={{ kullanici, girisYap, kayitOl, cikisYap }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
