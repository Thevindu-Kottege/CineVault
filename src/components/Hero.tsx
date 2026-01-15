"use client";

import Image from 'next/image';
import { Play, Info } from 'lucide-react';
import { Movie } from '@/types';

interface HeroProps {
    movie: Movie;
    onInfoClick: (movie: Movie) => void;
}

export function Hero({ movie, onInfoClick }: HeroProps) {
    return (
        <div className="relative h-[80vh] w-full">
            <div className="absolute inset-0">
                <Image
                    src={movie.backdropUrl || movie.posterUrl}
                    alt={movie.title}
                    fill
                    className="object-cover opacity-60"
                    priority
                />
                <div className="hero-gradient absolute inset-0" />
            </div>

            <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-20 md:px-12 md:pb-32 lg:pb-40">
                <h1 className="text-4xl font-bold md:text-6xl lg:text-7xl max-w-2xl mb-4 italic">
                    {movie.title}
                </h1>
                <p className="max-w-xl text-lg text-zinc-300 mb-6 line-clamp-3">
                    {movie.overview}
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={() => onInfoClick(movie)}
                        className="flex items-center gap-2 rounded bg-white px-8 py-3 text-black font-bold hover:bg-zinc-200 transition shadow-xl"
                    >
                        <Info size={24} />
                        More Info
                    </button>
                </div>
            </div>
        </div>
    );
}
