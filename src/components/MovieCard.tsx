"use client";

import Image from 'next/image';
import { ShoppingBasket, Info, Disc } from 'lucide-react';
import { Movie } from '@/types';
import { cn } from '@/lib/utils';

interface MovieCardProps {
    movie: Movie;
    onOrderClick: (movie: Movie) => void;
    onInfoClick: (movie: Movie) => void;
    isInBasket?: boolean;
    isAdmin?: boolean;
}

export function MovieCard({ movie, onOrderClick, onInfoClick, isInBasket, isAdmin }: MovieCardProps) {
    const year = movie.releaseDate ? movie.releaseDate.split('-')[0] : '';

    return (
        <div
            onClick={() => onInfoClick(movie)}
            className="netflix-card group min-w-[180px] h-[280px] rounded-lg overflow-hidden bg-zinc-900 border border-white/5 shadow-lg cursor-pointer transition-transform duration-300 hover:scale-[1.02] hover:z-10"
        >
            <Image
                src={movie.posterUrl || '/placeholder.jpg'}
                alt={movie.title}
                fill
                className="object-cover transition-all duration-500 group-hover:opacity-40"
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 200px"
                priority={movie.rating > 8}
            />

            <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                {movie.format === 'Blu-Ray' ? (
                    <span className="bg-blue-600/90 backdrop-blur-sm text-[8px] font-extrabold px-1 py-0.5 rounded text-white flex items-center gap-0.5 border border-white/10">
                        <Disc size={8} /> BD
                    </span>
                ) : (
                    <span className="bg-white/90 backdrop-blur-sm text-black text-[8px] font-extrabold px-1 py-0.5 rounded flex items-center gap-0.5 border border-black/10">
                        <Disc size={8} /> DVD
                    </span>
                )}
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 p-3 w-full">
                    <h3 className="text-xs font-bold truncate text-white mb-1">{movie.title}</h3>
                    <p className="text-[10px] text-zinc-400 mb-3">{year} • {movie.genre.split(',')[0]}</p>
                    <div className="flex gap-2">
                        {!isAdmin && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onOrderClick(movie); }}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-1.5 p-1.5 rounded text-[10px] font-bold transition-all",
                                    isInBasket
                                        ? "bg-green-600 text-white"
                                        : "bg-white text-black hover:bg-netflix-red hover:text-white"
                                )}
                            >
                                <ShoppingBasket size={12} />
                                {isInBasket ? 'Added' : 'Order'}
                            </button>
                        )}
                        <button
                            onClick={(e) => { e.stopPropagation(); onInfoClick(movie); }}
                            className="p-1.5 rounded bg-zinc-800 text-white hover:bg-zinc-700 transition-colors border border-white/10"
                        >
                            <Info size={12} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
