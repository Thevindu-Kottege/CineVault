"use client";

import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { MovieRow } from '@/components/MovieRow';
import { MovieDetailsModal } from '@/components/MovieDetailsModal';
import { WatchlistBasket } from '@/components/WatchlistBasket';
import { AdminArea } from '@/components/AdminArea';
import { ProfileSelector } from '@/components/auth/ProfileSelector';
import { SearchOverlay } from '@/components/SearchOverlay';
import { MovieCard } from '@/components/MovieCard';
import { Movie, UserProfile, Notification, Order } from '@/types';
import { Loader2, Filter, Github, Twitter, Mail, ExternalLink, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ProfileSettings } from '@/components/auth/ProfileSettings';
import { OrderHistoryModal } from '@/components/OrderHistoryModal';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [view, setView] = useState<'home' | 'library' | 'info' | 'settings'>('home');
  const [loading, setLoading] = useState(true);
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Library filters
  // Library filters
  const [libraryGenre, setLibraryGenre] = useState<string>('All');
  const [libraryLanguage, setLibraryLanguage] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const fetchMovies = useCallback(async () => {
    try {
      const response = await axios.get('/api/movies');
      setMovies(response.data);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching movies:', err);
      setError(err.response?.data?.error || 'Failed to connect to Google Sheets');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await axios.get('/api/orders');
      const savedUser = localStorage.getItem('cinevault_current_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        const cloudOrders = response.data.filter((o: any) => o.userId === u.id);

        setCurrentUser(prev => {
          if (!prev) return null;
          // Only update if something changed to prevent infinite loop
          const currentOrders = prev.orderHistory || [];
          if (JSON.stringify(currentOrders) === JSON.stringify(cloudOrders)) return prev;

          const updated = { ...prev, orderHistory: cloudOrders };
          // Sync back to local storage
          localStorage.setItem('cinevault_current_user', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  }, []); // No dependencies

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await axios.get('/api/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, []);

  useEffect(() => {
    const initFetch = async () => {
      await fetchMovies();
      await fetchOrders();
      await fetchNotifications();
    };
    initFetch();

    const interval = setInterval(() => {
      fetchMovies();
      fetchOrders();
      fetchNotifications();
    }, 10000); // Poll every 10s

    const stored = localStorage.getItem('cinevault_watchlist');
    if (stored) setWatchlist(JSON.parse(stored));

    const savedUser = localStorage.getItem('cinevault_current_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    return () => clearInterval(interval);
    // Explicitly empty or minimal to prevent loop
  }, [fetchMovies, fetchOrders, fetchNotifications]);

  useEffect(() => {
    if (movies.length > 0) {
      const sortedByRating = [...movies].sort((a, b) => b.rating - a.rating);
      setHeroMovie(sortedByRating[0]);
    }
  }, [movies]);

  const addNotification = async (
    message: string,
    type: Notification['type'] = 'order',
    targetUserId?: string,
    orderId?: string,
    items?: string[]
  ) => {
    const newNotif: Notification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      message,
      type,
      date: Date.now(),
      read: false,
      userId: currentUser?.id,
      targetUserId,
      orderId,
      items
    };

    try {
      await axios.post('/api/notifications', newNotif);
      setNotifications(prev => [newNotif, ...prev]);
    } catch (err) {
      console.error('Failed to sync notification:', err);
      // Fallback to local
      setNotifications(prev => [newNotif, ...prev]);
    }
  };

  const handleNotificationRead = async (id: string, clear: boolean = false) => {
    // For now we just update local state and let polling or next reload handle it
    // In a real app we'd have a PATCH endpoint for notifications
    const updated = clear
      ? notifications.filter(n => n.id !== id)
      : notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
  };

  const handleAdminMarkDone = (orderId: string, notificationId: string) => {
    const profilesStr = localStorage.getItem('cinevault_profiles');
    if (profilesStr) {
      const profiles = JSON.parse(profilesStr);
      let found = false;
      const updatedProfiles = profiles.map((p: UserProfile) => {
        const orderIndex = p.orderHistory?.findIndex(o => o.id === orderId);
        if (orderIndex !== -1 && orderIndex !== undefined) {
          const updatedHistory = [...p.orderHistory];
          updatedHistory[orderIndex] = { ...updatedHistory[orderIndex], status: 'Completed' };
          found = true;
          return { ...p, orderHistory: updatedHistory };
        }
        return p;
      });

      if (found) {
        localStorage.setItem('cinevault_profiles', JSON.stringify(updatedProfiles));
        const owner = updatedProfiles.find((p: UserProfile) => p.orderHistory?.some(o => o.id === orderId));
        if (currentUser?.id === owner?.id) {
          setCurrentUser(owner);
          localStorage.setItem('cinevault_current_user', JSON.stringify(owner));
        }
      }
    }
    handleNotificationRead(notificationId, true);
  };

  const addToWatchlist = (movie: Movie) => {
    const exists = watchlist.find((m) => m.title === movie.title && m.format === movie.format);
    if (!exists) {
      const newList = [...watchlist, movie];
      setWatchlist(newList);
      localStorage.setItem('cinevault_watchlist', JSON.stringify(newList));
    }
  };

  const removeFromWatchlist = (title: string) => {
    const newList = watchlist.filter((m) => m.title !== title);
    setWatchlist(newList);
    localStorage.setItem('cinevault_watchlist', JSON.stringify(newList));
  };

  const handleCheckout = async () => {
    if (!currentUser) return;

    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      date: Date.now(),
      items: [...watchlist],
      status: 'Placed',
      userId: currentUser.id,
      userName: currentUser.name
    };

    try {
      await axios.post('/api/orders', newOrder);
      await axios.patch('/api/movies', { items: watchlist });
      fetchMovies();
      fetchOrders();
    } catch (err) {
      console.error('Failed to sync order:', err);
    }

    const updatedUser = {
      ...currentUser,
      orderHistory: [newOrder, ...(currentUser.orderHistory || [])]
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('cinevault_current_user', JSON.stringify(updatedUser));

    const profilesString = localStorage.getItem('cinevault_profiles');
    if (profilesString) {
      const profiles = JSON.parse(profilesString);
      const updatedProfiles = profiles.map((p: UserProfile) => p.id === currentUser.id ? updatedUser : p);
      localStorage.setItem('cinevault_profiles', JSON.stringify(updatedProfiles));

      addNotification(`Order placed successfully: ${watchlist.length} items.`, 'status_update', currentUser.id, newOrder.id);

      const adminProfile = profiles.find((p: UserProfile) => p.isAdmin);
      if (adminProfile && adminProfile.id !== currentUser.id) {
        addNotification(
          `New order from ${currentUser.name}: ${watchlist.length} items`,
          'order',
          adminProfile.id,
          newOrder.id,
          watchlist.map(m => m.title)
        );
      }
    }

    setWatchlist([]);
    localStorage.removeItem('cinevault_watchlist');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('cinevault_current_user');
    setView('home');
  };

  const selectUser = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('cinevault_current_user', JSON.stringify(user));
  };

  const handleProfileUpdate = (updatedUser: UserProfile | null) => {
    if (!updatedUser) {
      handleLogout();
    } else {
      setCurrentUser(updatedUser);
      localStorage.setItem('cinevault_current_user', JSON.stringify(updatedUser));
      if (!updatedUser.isAdmin) {
        addNotification(`Profile updated: ${updatedUser.name}`, 'profile_change');
      }
    }
    setIsProfileSettingsOpen(false);
  };

  // Preference for genre sorting (default 2 -> 3rd genre)
  const [preferredGenreIndex, setPreferredGenreIndex] = useState(2);

  const genres = [...new Set(movies.flatMap((m) => {
    const parts = m.genre.split(', ');
    return parts.length > preferredGenreIndex ? [parts[preferredGenreIndex]] : [parts[0]];
  }))].slice(0, 10);

  const languages = [...new Set(movies.map(m => m.language))];
  const libraryGenres = ['All', ...new Set(movies.flatMap((m) => m.genre.split(', ')))];

  const filteredLibrary = movies.filter(m =>
    (libraryGenre === 'All' || m.genre.includes(libraryGenre)) &&
    (libraryLanguage === 'All' || m.language === libraryLanguage)
  );

  if (!currentUser) {
    return <ProfileSelector onProfileSelect={selectUser} />;
  }

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#141414]">
        <Loader2 className="animate-spin text-netflix-red" size={48} />
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#141414] overflow-x-hidden">
      <Navbar
        user={currentUser}
        onLogout={handleLogout}
        onBasketClick={() => setIsBasketOpen(true)}
        basketCount={watchlist.length}
        onInfoTabClick={() => setView('info')}
        onHomeClick={() => setView('home')}
        onLibraryClick={() => setView('library')}
        onSettingsClick={() => setView('settings')}
        onSearchClick={() => setIsSearchOpen(true)}
        onProfileEditClick={() => setIsProfileSettingsOpen(true)}
        onOrderHistoryClick={() => setIsOrderHistoryOpen(true)}
        activeTab={view}
        notifications={notifications}
        onNotificationRead={handleNotificationRead}
        onAdminMarkDone={handleAdminMarkDone}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        movies={movies}
        onAddClick={addToWatchlist}
        onInfoClick={setSelectedMovie}
        basketItems={watchlist}
      />

      <ProfileSettings
        isOpen={isProfileSettingsOpen}
        onClose={() => setIsProfileSettingsOpen(false)}
        user={currentUser}
        onUpdate={handleProfileUpdate}
      />

      <OrderHistoryModal
        isOpen={isOrderHistoryOpen}
        onClose={() => setIsOrderHistoryOpen(false)}
        user={currentUser}
      />

      {error && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-red-600/90 text-white px-6 py-3 rounded-lg font-bold shadow-2xl border border-red-500 animate-bounce text-sm md:text-base whitespace-nowrap">
          ⚠️ {error}
        </div>
      )}

      {view === 'settings' ? (
        <div className="pt-24 min-h-screen">
          <AdminArea onMovieAdded={fetchMovies} movies={movies} mode="settings" />
        </div>
      ) : view === 'info' ? (
        <div className="pt-24 min-h-screen">
          <AdminArea onMovieAdded={fetchMovies} movies={movies} mode="info" />
        </div>
      ) : view === 'home' ? (
        <div className="pb-24">
          {heroMovie ? (
            <Hero
              movie={heroMovie}
              onInfoClick={setSelectedMovie}
            />
          ) : (
            <div className="pt-40 px-6 md:px-12 text-center text-zinc-500">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">{error ? 'Connection Issue' : 'No movies in collection'}</h2>
              <p className="max-w-md mx-auto text-sm md:text-base">
                {error ? 'Check your Google Sheets configuration in .env.local' : 'Visit settings to start scanning your collection!'}
              </p>
            </div>
          )}

          <div className="relative z-20 md:-mt-20 space-y-8 md:space-y-12">
            <MovieRow
              title="Recently Added"
              movies={[...movies].reverse().slice(0, 10)}
              onOrderClick={addToWatchlist}
              onInfoClick={setSelectedMovie}
              basketItems={watchlist}
              isAdmin={currentUser.isAdmin}
            />

            {/* Language-Specific Row: Hindi */}
            {movies.some(m => m.language.toLowerCase() === 'hindi') && (
              <MovieRow
                title="Hindi Cinema"
                movies={movies.filter(m => m.language.toLowerCase() === 'hindi')}
                onOrderClick={addToWatchlist}
                onInfoClick={setSelectedMovie}
                basketItems={watchlist}
                isAdmin={currentUser.isAdmin}
              />
            )}

            {genres.slice(0, 3).map((genre) => {
              // Priority logic: Group by language first, never mix different languages in a row.
              // For a genre row, we'll pick the language that has the most movies in this genre.
              const genreMovies = movies.filter(m => {
                const parts = m.genre.split(', ');
                const targetGenre = parts.length > preferredGenreIndex ? parts[preferredGenreIndex] : parts[0];
                return targetGenre === genre;
              });

              const languageGroups = [...new Set(genreMovies.map(m => m.language))];

              return languageGroups.map(lang => (
                <MovieRow
                  key={`home-genre-${genre}-${lang}`}
                  title={`${lang} ${genre}`}
                  movies={genreMovies.filter(m => m.language === lang)}
                  onOrderClick={addToWatchlist}
                  onInfoClick={setSelectedMovie}
                  basketItems={watchlist}
                  isAdmin={currentUser.isAdmin}
                />
              ));
            })}
          </div>
        </div>
      ) : (
        <div className="pt-32 px-4 md:px-12 pb-24 min-h-screen">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-2 tracking-tight transition-all">Movie Library</h2>
              <p className="text-zinc-500 text-base md:text-lg font-medium italic">Your complete physical collection</p>
            </div>

            <div className="relative">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-3 bg-zinc-800/40 p-3 rounded-xl border border-white/5 hover:bg-zinc-800 transition shadow-lg group"
              >
                <Filter size={20} className={cn("text-zinc-500 group-hover:text-netflix-red transition", isFilterOpen && "text-netflix-red")} />
                <span className="text-zinc-300 font-bold text-sm">
                  {libraryLanguage !== 'All' ? libraryLanguage : libraryGenre !== 'All' ? libraryGenre : 'Filters'}
                </span>
                <ChevronDown size={16} className={cn("text-zinc-500 transition-transform", isFilterOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {isFilterOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-72 glass-dark rounded-2xl shadow-3xl p-6 z-[100] border border-white/10 space-y-6"
                  >
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Language</h4>
                      <div className="flex flex-wrap gap-2">
                        {['All', ...languages].map(l => (
                          <button
                            key={l}
                            onClick={() => { setLibraryLanguage(l); setIsFilterOpen(false); }}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
                              libraryLanguage === l ? "bg-netflix-red text-white" : "bg-white/5 text-zinc-400 hover:text-white"
                            )}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Genre</h4>
                      <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto no-scrollbar">
                        {libraryGenres.map(g => (
                          <button
                            key={g}
                            onClick={() => { setLibraryGenre(g); setIsFilterOpen(false); }}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-bold transition",
                              libraryGenre === g ? "bg-netflix-red text-white" : "bg-white/5 text-zinc-400 hover:text-white"
                            )}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-10">
            {filteredLibrary.map(movie => (
              <MovieCard
                key={`${movie.title}-${movie.format}`}
                movie={movie}
                onOrderClick={addToWatchlist}
                onInfoClick={setSelectedMovie}
                isInBasket={watchlist.some(m => m.title === movie.title && m.format === movie.format)}
                isAdmin={currentUser.isAdmin}
              />
            ))}
          </div>

          {filteredLibrary.length === 0 && (
            <div className="text-center py-40">
              <p className="text-zinc-500 text-xl italic">No movies found in this category.</p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-zinc-950/80 border-t border-white/5 py-12 px-6 md:px-12 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="space-y-4 max-w-sm">
            <h2 className="text-netflix-red text-2xl font-black tracking-tighter">CINEVAULT</h2>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Your premium personal cinema cataloging system. Precision scanning, TMDb integration, and a cinematic experience for your physical collection.
            </p>
            <div className="flex gap-8">
              <a href="mailto:digitallyenhanced6@gmail.com" className="hover:text-white transition cursor-pointer">
                <Mail size={20} />
              </a>
              <Github className="hover:text-white transition cursor-pointer" size={20} />
              <Twitter className="hover:text-white transition cursor-pointer" size={20} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-2 gap-12 md:gap-24">
              <div className="space-y-4">
                <h3 className="text-white font-bold text-sm tracking-widest uppercase">Navigation</h3>
                <ul className="text-zinc-500 text-sm space-y-2">
                  <li><button onClick={() => setView('home')} className="hover:text-netflix-red transition">Home Feed</button></li>
                  <li><button onClick={() => setView('library')} className="hover:text-netflix-red transition">Full Library</button></li>
                  <li><button onClick={() => setView('info')} className="hover:text-netflix-red transition">Insights</button></li>
                  {currentUser?.isAdmin && <li><button onClick={() => setView('settings')} className="hover:text-netflix-red transition text-netflix-red/80">Settings</button></li>}
                </ul>
              </div>
              <div className="space-y-4">
                <h3 className="text-white font-bold text-sm tracking-widest uppercase">Legal</h3>
                <ul className="text-zinc-500 text-sm space-y-2">
                  <li className="flex items-center gap-1">Privacy Policy <ExternalLink size={10} /></li>
                  <li className="flex items-center gap-1">Terms of Service <ExternalLink size={10} /></li>
                  <li className="flex items-center gap-1">Cookie Preferences <ExternalLink size={10} /></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <MovieDetailsModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onOrderClick={addToWatchlist}
        isInBasket={watchlist.some(m => m?.title === selectedMovie?.title && m?.format === selectedMovie?.format)}
        isAdmin={currentUser?.isAdmin}
      />

      <WatchlistBasket
        isOpen={isBasketOpen}
        onClose={() => setIsBasketOpen(false)}
        movies={watchlist}
        onRemove={removeFromWatchlist}
        onCheckout={handleCheckout}
      />
    </main>
  );
}
