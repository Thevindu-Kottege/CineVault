"use client";

import { useState } from 'react';
import { X, ShoppingBasket, Trash2, CheckCircle, Send } from 'lucide-react';
import Image from 'next/image';
import { Movie } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

interface WatchlistBasketProps {
    isOpen: boolean;
    onClose: () => void;
    movies: Movie[];
    onRemove: (title: string) => void;
    onCheckout: () => void;
}

export function WatchlistBasket({ isOpen, onClose, movies, onRemove, onCheckout }: WatchlistBasketProps) {
    const [isOrdered, setIsOrdered] = useState(false);

    const handleCheckout = () => {
        onCheckout();
        setIsOrdered(true);
        setTimeout(() => {
            setIsOrdered(false);
            onClose();
        }, 3000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 z-[120] w-full max-w-md glass-dark flex flex-col shadow-2xl border-l border-white/10"
                    >
                        <div className="p-6 flex items-center justify-between border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <ShoppingBasket className="text-netflix-red" />
                                <h2 className="text-xl font-bold">Order Basket</h2>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                            {isOrdered ? (
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="h-full flex flex-col items-center justify-center text-center space-y-4"
                                >
                                    <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-4">
                                        <CheckCircle size={48} className="text-white" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white">Order Placed!</h3>
                                    <p className="text-zinc-400">The admin has been notified. Get the popcorn ready!</p>
                                </motion.div>
                            ) : movies.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
                                    <ShoppingBasket size={64} opacity={0.2} />
                                    <p>Your basket is empty.</p>
                                </div>
                            ) : (
                                movies.map((movie, idx) => (
                                    <div key={`${movie.title}-${idx}`} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 group hover:bg-white/10 transition">
                                        <div className="relative w-16 h-24 flex-shrink-0">
                                            <Image
                                                src={movie.posterUrl}
                                                alt={movie.title}
                                                fill
                                                className="object-cover rounded-md"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold truncate text-white">{movie.title}</h3>
                                                <button
                                                    onClick={() => onRemove(movie.title)}
                                                    className="p-1 text-zinc-500 hover:text-red-500 transition"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            <p className="text-xs text-zinc-500 mt-1 uppercase tracking-wider font-bold">{movie.format}</p>
                                            <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{movie.genre}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {!isOrdered && (
                            <div className="p-6 border-t border-white/10 space-y-4 bg-zinc-900/50">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-zinc-500">Items selected:</span>
                                    <span className="text-white font-bold">{movies.length}</span>
                                </div>
                                <button
                                    onClick={handleCheckout}
                                    disabled={movies.length === 0}
                                    className="w-full bg-netflix-red py-4 rounded-md font-bold text-white flex items-center justify-center gap-2 hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/20"
                                >
                                    <Send size={18} />
                                    Checkout Now
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
