import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface GalleryImage {
  id: string;
  url: string;
  prompt: string;
  category: string;
  favorite: boolean;
  createdAt: string;
}

interface GalleryState {
  images: GalleryImage[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  addImage: (image: GalleryImage) => void;
  deleteImage: (id: string) => void;
  getFavorites: () => GalleryImage[];
}

export const useGalleryStore = create<GalleryState>()(
  persist(
    (set, get) => ({
      images: [],
      favorites: [],
      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((f) => f !== id)
            : [...state.favorites, id],
          images: state.images.map((img) =>
            img.id === id ? { ...img, favorite: !img.favorite } : img
          ),
        })),
      addImage: (image) => set((state) => ({ images: [image, ...state.images] })),
      deleteImage: (id) =>
        set((state) => ({
          images: state.images.filter((img) => img.id !== id),
          favorites: state.favorites.filter((f) => f !== id),
        })),
      getFavorites: () => get().images.filter((img) => img.favorite),
    }),
    { name: "gallery-storage" }
  )
);