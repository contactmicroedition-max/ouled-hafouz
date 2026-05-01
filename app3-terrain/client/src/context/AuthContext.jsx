import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('terrain_user');
    return raw ? JSON.parse(raw) : null;
  });

  function login(token, u) {
    localStorage.setItem('terrain_token', token);
    localStorage.setItem('terrain_user', JSON.stringify(u));
    setUser(u);
  }

  function logout() {
    localStorage.removeItem('terrain_token');
    localStorage.removeItem('terrain_user');
    setUser(null);
  }

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
