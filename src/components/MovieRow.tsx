"use client";

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { Movie } from '@/types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface MovieRowProps {
    title: string;
    movies: Movie[];
    onOrderClick: (movie: Movie) => void;
    onInfoClick: (movie: Movie) => void;
    basketItems?: Movie[];
    isAdmin?: boolean;
}

export function MovieRow({ title, movies, onOrderClick, onInfoClick, basketItems = [], isAdmin }: MovieRowProps) {
    const rowRef = useRef<HTMLDivElement>(null);
    const [bounceSide, setBounceSide] = useState<'left' | 'right' | null>(null);

    const slide = (direction: 'left' | 'right') => {
        if (rowRef.current) {
            const { scrollLeft, clientWidth, scrollWidth } = rowRef.current;

            if (direction === 'left') {
                if (scrollLeft <= 0) {
                    triggerBounce('left');
                } else {
                    rowRef.current.scrollTo({ left: scrollLeft - clientWidth, behavior: 'smooth' });
                }
            } else {
                if (scrollLeft + clientWidth >= scrollWidth - 5) {
                    triggerBounce('right');
                } else {
                    rowRef.current.scrollTo({ left: scrollLeft + clientWidth, behavior: 'smooth' });
                }
            }
        }
    };

    const triggerBounce = (side: 'left' | 'right') => {
        setBounceSide(side);
        setTimeout(() => setBounceSide(null), 400);
    };

    if (movies.length === 0) return null;

    return (
        <div className="space-y-4 px-4 md:px-12 py-2">
            <h2 className="text-xl md:text-2xl font-bold text-zinc-100/90 tracking-tight">{title}</h2>

            <div className="group relative">
                <button
                    onClick={() => slide('left')}
                    className="absolute left-[-2rem] top-0 bottom-0 z-40 m-auto h-full w-12 cursor-pointer items-center justify-center bg-black/40 opacity-0 transition hover:bg-black/60 group-hover:opacity-100 flex rounded-r-lg"
                >
                    <ChevronLeft size={40} className="text-white" />
                </button>

                <motion.div
                    ref={rowRef}
                    animate={bounceSide === 'left' ? { x: [0, 20, 0] } : bounceSide === 'right' ? { x: [0, -20, 0] } : { x: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="flex items-center gap-4 overflow-x-scroll no-scrollbar scroll-smooth py-4"
                >
                    {movies.map((movie, idx) => (
                        <MovieCard
                            key={`${movie.title}-${idx}`}
                            movie={movie}
                            onOrderClick={onOrderClick}
                            onInfoClick={onInfoClick}
                            isInBasket={basketItems.some(item => item.title === movie.title && item.format === movie.format)}
                            isAdmin={isAdmin}
                        />
                    ))}
                </motion.div>

                <button
                    onClick={() => slide('right')}
                    className="absolute right-[-2rem] top-0 bottom-0 z-40 m-auto h-full w-12 cursor-pointer items-center justify-center bg-black/40 opacity-0 transition hover:bg-black/60 group-hover:opacity-100 flex rounded-l-lg"
                >
                    <ChevronRight size={40} className="text-white" />
                </button>
            </div>
        </div>
    );
}
