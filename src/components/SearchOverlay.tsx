"use client";

import { useState } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Movie } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { MovieCard } from './MovieCard';
import { cn } from '@/lib/utils';

interface SearchOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    movies: Movie[];
    onAddClick: (movie: Movie) => void;
    onInfoClick: (movie: Movie) => void;
    basketItems?: Movie[];
}

export function SearchOverlay({ isOpen, onClose, movies, onAddClick, onInfoClick, basketItems = [] }: SearchOverlayProps) {
    const [query, setQuery] = useState('');
    const [selectedGenre, setSelectedGenre] = useState<string>('All');

    const genres = ['All', ...new Set(movies.flatMap(m => m.genre.split(', ')))];

    const filteredMovies = movies.filter(movie => {
        const matchesQuery = movie.title.toLowerCase().includes(query.toLowerCase()) ||
            movie.genre.toLowerCase().includes(query.toLowerCase());
        const matchesGenre = selectedGenre === 'All' || movie.genre.includes(selectedGenre);
        return matchesQuery && matchesGenre;
    });

    const calculateMatch = (title: string, search: string) => {
        if (!search) return 0;
        const normalizedTitle = title.toLowerCase();
        const normalizedSearch = search.toLowerCase();
        if (normalizedTitle === normalizedSearch) return 99;
        if (normalizedTitle.startsWith(normalizedSearch)) return 95;
        if (normalizedTitle.includes(normalizedSearch)) return 85;
        return 70;
    };

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-[#141414]/98 backdrop-blur-2xl pt-24 px-4 md:px-12 overflow-y-auto"
        >
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 w-6 h-6" />
                        <input
                            autoFocus
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Titles, people, genres"
                            className="w-full bg-zinc-800/40 border border-white/5 text-white text-xl md:text-3xl p-6 pl-16 rounded-2xl focus:outline-none focus:border-netflix-red/50 transition shadow-2xl"
                        />
                    </div>
                    <button
                        onClick={onClose}
                        className="p-4 hover:bg-zinc-800/50 rounded-full transition group"
                    >
                        <X size={36} className="text-zinc-500 group-hover:text-white" />
                    </button>
                </div>

                <div className="flex items-center gap-4 mb-12 overflow-x-auto no-scrollbar py-2">
                    <Filter className="text-zinc-600 flex-shrink-0" size={20} />
                    {genres.map(genre => (
                        <button
                            key={genre}
                            onClick={() => setSelectedGenre(genre)}
                            className={cn(
                                "px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap",
                                selectedGenre === genre
                                    ? "bg-white text-black shadow-lg scale-105"
                                    : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
                            )}
                        >
                            {genre}
                        </button>
                    ))}
                </div>

                {filteredMovies.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-6 gap-y-12 pb-32">
                        {filteredMovies.map(movie => {
                            const match = calculateMatch(movie.title, query);
                            const isInBasket = basketItems.some(item => item.title === movie.title && item.format === movie.format);
                            return (
                                <div key={`${movie.title}-${movie.format}`} className="relative group">
                                    {query && (
                                        <div className="absolute -top-6 left-0 flex items-center gap-2">
                                            <span className="text-green-500 text-xs font-black tracking-widest uppercase">
                                                {match}% Match
                                            </span>
                                        </div>
                                    )}
                                    <MovieCard
                                        movie={movie}
                                        onOrderClick={onAddClick}
                                        onInfoClick={onInfoClick}
                                        isInBasket={isInBasket}
                                    />
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-40 border-2 border-dashed border-white/5 rounded-3xl">
                        <p className="text-zinc-600 text-2xl font-medium italic">No matches found for your search.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
