export interface IProduct {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  currency: string;
  image: string;
  description: string;
}
export interface IImgProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}
export interface CartItem {
  id: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}
export interface FiltersState {
  category: string | null;
  favoritesOnly: boolean;
}
export interface FavoritesState {
  ids: string[];
}
