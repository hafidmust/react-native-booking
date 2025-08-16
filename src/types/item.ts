export interface Item {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  category: string;
  availability: boolean;
}

export interface ItemDetail extends Item {
  longDescription: string;
  features: string[];
  images: string[];
  reviews: Review[];
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Booking {
  id: string;
  itemId: string;
  userId: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  totalPrice: number;
}