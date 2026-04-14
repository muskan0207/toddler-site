import { useState, useEffect } from "react";

export const useFavorites = () => {
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem("favorites") || "[]"));

  useEffect(() => {
    const onStorage = () => setFavorites(JSON.parse(localStorage.getItem("favorites") || "[]"));
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleFavorite = (title) => {
    const updated = favorites.includes(title)
      ? favorites.filter(f => f !== title)
      : [...favorites, title];
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
    window.dispatchEvent(new Event("storage"));
  };

  return { favorites, toggleFavorite };
};
