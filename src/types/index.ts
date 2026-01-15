export interface Movie {
  id?: string;
  title: string;
  genre: string;
  language: string;
  releaseDate: string;
  rating: number;
  posterUrl: string;
  quantity: number;
  overview?: string;
  backdropUrl?: string;
  tmdbId?: number;
  format?: 'DVD' | 'Blu-Ray';
  trailerUrl?: string;
  orderCount?: number;
}

export interface TMDbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  original_language: string;
}

export interface UserProfile {
  id: string;
  name: string;
  color: string;
  isAdmin: boolean;
  orderHistory: Order[];
  avatarIcon?: string;
}

export interface Order {
  id: string;
  date: number;
  items: Movie[];
  status: 'Placed' | 'Processing' | 'Completed';
  userId: string;
  userName: string;
}

export interface Notification {
  id: string;
  type: 'order' | 'profile_change' | 'request' | 'status_update';
  message: string;
  date: number;
  read: boolean;
  userId?: string;     // The user who triggered it, or the intended recipient
  targetUserId?: string; // Who should see this notification
  orderId?: string;    // If associated with an order
  items?: string[];     // List of movie titles for admin view
}

export interface WatchlistMovie extends Movie {
  addedAt: number;
}
