"use client";

import { X, ShoppingBasket, Star, Youtube, Disc } from 'lucide-react';
import Image from 'next/image';
import { Movie } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MovieDetailsModalProps {
    movie: Movie | null;
    onClose: () => void;
    onOrderClick: (movie: Movie) => void;
    isInBasket: boolean;
    isAdmin?: boolean;
}

export function MovieDetailsModal({ movie, onClose, onOrderClick, isInBasket, isAdmin }: MovieDetailsModalProps) {
    if (!movie) return null;

    // Format helpers
    const year = movie.releaseDate ? movie.releaseDate.split('-')[0] : 'N/A';
    const rating = movie.rating ? movie.rating.toFixed(1) : '0.0';

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-xl glass-dark shadow-2xl no-scrollbar border border-white/10"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-50 p-2 rounded-full bg-zinc-900/50 hover:bg-zinc-800 transition"
                    >
                        <X size={24} />
                    </button>

                    <div className="relative h-64 md:h-96 w-full">
                        <Image
                            src={movie.backdropUrl || movie.posterUrl}
                            alt={movie.title}
                            fill
                            className="object-cover"
                        />
                        <div className="card-gradient absolute inset-0" />

                        <div className="absolute bottom-8 left-8 right-8">
                            <div className="flex items-center gap-2 mb-2">
                                {movie.format === 'Blu-Ray' ? (
                                    <span className="bg-blue-600 text-[10px] font-extrabold px-1.5 py-0.5 rounded text-white flex items-center gap-1">
                                        <Disc size={12} /> BLU-RAY
                                    </span>
                                ) : (
                                    <span className="bg-white text-black text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-1">
                                        <Disc size={12} /> DVD
                                    </span>
                                )}
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg">{movie.title}</h2>
                            <div className="flex gap-4">
                                {!isAdmin && (
                                    <button
                                        onClick={() => onOrderClick(movie)}
                                        className={cn(
                                            "flex items-center gap-2 rounded px-8 py-2 font-bold transition-all",
                                            isInBasket
                                                ? "bg-green-600 text-white"
                                                : "bg-white text-black hover:bg-zinc-200"
                                        )}
                                    >
                                        <ShoppingBasket size={20} />
                                        {isInBasket ? 'Added' : 'Order Now'}
                                    </button>
                                )}
                                {movie.trailerUrl && (
                                    <a
                                        href={movie.trailerUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 rounded bg-zinc-600/50 backdrop-blur-md px-8 py-2 text-white font-bold hover:bg-zinc-600 transition"
                                    >
                                        <Youtube size={20} />
                                        Trailer
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-8 grid md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-6">
                            <div className="flex items-center flex-wrap gap-4 text-zinc-400 font-medium">
                                <span className="text-white text-lg">{year}</span>
                                <div className="flex items-center gap-2 bg-zinc-800 px-3 py-1 rounded-full text-white font-bold border border-white/10">
                                    <Star size={16} className="fill-yellow-500 text-yellow-500" />
                                    {rating}
                                </div>
                                <span className="border border-zinc-600 px-2 py-0.5 text-xs rounded uppercase tracking-wider">
                                    {movie.format === 'Blu-Ray' ? 'BD' : 'DVD'}
                                </span>
                                <span className="text-zinc-500">
                                    {movie.quantity} {movie.quantity === 1 ? 'copy' : 'copies'} in stock
                                </span>
                            </div>
                            <p className="text-lg leading-relaxed text-zinc-200">
                                {movie.overview || "No overview available for this movie."}
                            </p>
                        </div>

                        <div className="space-y-5 text-sm">
                            <div>
                                <span className="text-zinc-500 font-bold block mb-1">GENRE</span>
                                <span className="text-zinc-200">{movie.genre}</span>
                            </div>
                            <div>
                                <span className="text-zinc-500 font-bold block mb-1">LANGUAGE</span>
                                <span className="text-zinc-200 uppercase">{movie.language}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
