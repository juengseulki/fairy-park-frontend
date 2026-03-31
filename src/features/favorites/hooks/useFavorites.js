import { useCallback, useMemo, useState } from "react";
import { getFavorites, toggleFavorite } from "../services/favoriteService";

function useFavorites(parkingId) {
  const [favorites, setFavorites] = useState(() => getFavorites());

  const favorite = useMemo(() => {
    if (parkingId == null) return false;
    return favorites.some((item) => item.id === parkingId);
  }, [favorites, parkingId]);

  const refreshFavorites = useCallback(() => {
    setFavorites(getFavorites());
  }, []);

  const handleToggleFavorite = useCallback((parking) => {
    const result = toggleFavorite(parking);
    setFavorites(getFavorites());
    return result;
  }, []);

  return {
    favorites,
    favorite,
    toggleFavorite: handleToggleFavorite,
    refreshFavorites,
  };
}

export default useFavorites;
