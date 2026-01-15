"use client";

import { useState, useRef, useEffect } from 'react';
import { Camera, Search, X, Loader2, Check, Plus, Trash2, Database, Users, TrendingUp, Filter, Disc, Settings as SettingsIcon, Info, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import { createWorker } from 'tesseract.js';
import { getImageUrl } from '@/lib/tmdb';
import axios from 'axios';
import { Movie, TMDbMovie, UserProfile } from '@/types';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { searchMovies as searchTMDb, GENRE_MAP } from '@/lib/tmdb';

interface AdminAreaProps {
    onMovieAdded: () => void;
    movies: Movie[];
    mode: 'info' | 'settings';
}

export function AdminArea({ onMovieAdded, movies, mode }: AdminAreaProps) {
    const [showAddMenu, setShowAddMenu] = useState(false);
    const [addMode, setAddMode] = useState<'scan' | 'manual' | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<TMDbMovie[]>([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string>('');
    const [format, setFormat] = useState<'DVD' | 'Blu-Ray'>('DVD');
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isLibraryExpanded, setIsLibraryExpanded] = useState(true);
    const [isProfilesExpanded, setIsProfilesExpanded] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<'alphabetical' | 'date'>('date');
    const [movieToDelete, setMovieToDelete] = useState<Movie | null>(null);
    const [newProfileName, setNewProfileName] = useState('');
    const [newProfileColor, setNewProfileColor] = useState('bg-zinc-600');

    const webcamRef = useRef<Webcam>(null);

    useEffect(() => {
        const saved = localStorage.getItem('cinevault_profiles');
        if (saved) setProfiles(JSON.parse(saved));
    }, []);

    const captureAndScan = async () => {
        if (!webcamRef.current) return;
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;
        setCapturedImage(imageSrc);
        setIsScanning(true);
        setStatus('Capturing image...');

        try {
            setStatus('Scanning with AI...');
            let text = '';
            try {
                const response = await axios.post('/api/ocr', { image: imageSrc });
                text = response.data.text;
            } catch (err) {
                const worker = await createWorker('eng');
                const { data: { text: localText } } = await worker.recognize(imageSrc);
                await worker.terminate();
                text = localText;
            }

            if (!text || text.trim().length < 2) {
                alert('No text detected. Try again.');
                setCapturedImage(null);
                setIsScanning(false);
                return;
            }

            // Clean text - remove common movie metadata that messes up search
            const cleanText = text.replace(/blu-ray|dvd|full screen|special edition|collector's edition|widescreen/gi, '').trim();
            const lines = cleanText.split('\n').filter(line => line.trim().length > 2);
            const titleGuess = lines[0] || cleanText.split('\n')[0];

            const results = await searchTMDb(titleGuess);
            if (results.length > 0) {
                setSearchResults(results);
                setAddMode('manual');
                setQuery(titleGuess);
            } else {
                alert(`Not found: ${titleGuess}`);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsScanning(false);
            setStatus('');
        }
    };

    const handleManualSearch = async (val: string) => {
        setQuery(val);
        if (val.length > 2) {
            setLoading(true);
            try {
                const results = await searchTMDb(val);
                setSearchResults(results);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
    };

    const showPopup = (msg: string) => {
        setSuccessMessage(msg);
        setTimeout(() => setSuccessMessage(null), 3000);
    };

    const addMovieToStore = async (tmdbMovie: any) => {
        setLoading(true);
        setStatus('Fetching metadata...');
        try {
            const details = await axios.get(`/api/tmdb/movie/${tmdbMovie.id}`);
            const fullData = details.data;

            const trailer = fullData.videos?.results?.find(
                (v: any) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
            );

            const newMovie: Partial<Movie> = {
                title: fullData.title,
                genre: fullData.genres?.map((g: any) => g.name).join(', ') || 'Various',
                language: fullData.original_language,
                releaseDate: fullData.release_date,
                rating: fullData.vote_average,
                posterUrl: `https://image.tmdb.org/t/p/w500${fullData.poster_path}`,
                backdropUrl: `https://image.tmdb.org/t/p/original${fullData.backdrop_path}`,
                overview: fullData.overview,
                tmdbId: fullData.id,
                format: format,
                trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined,
            };

            await axios.post('/api/movies', newMovie);
            onMovieAdded();
            setShowAddMenu(false);
            setAddMode(null);
            showPopup(`Added: ${fullData.title}`);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setStatus('');
        }
    };

    const deleteMovieFromStore = async () => {
        if (!movieToDelete) return;
        setLoading(true);
        try {
            await axios.delete(`/api/movies`, { data: { title: movieToDelete.title } });
            onMovieAdded();
            showPopup('Movie removed successfully.');
            setMovieToDelete(null);
        } catch (error) {
            console.error(error);
            alert('Failed to remove movie.');
        } finally {
            setLoading(false);
        }
    };

    const addProfile = () => {
        if (!newProfileName.trim()) return;
        const newProfile: UserProfile = {
            id: Date.now().toString(),
            name: newProfileName,
            color: newProfileColor,
            isAdmin: false,
            orderHistory: []
        };
        const updated = [...profiles, newProfile];
        setProfiles(updated);
        localStorage.setItem('cinevault_profiles', JSON.stringify(updated));
        setNewProfileName('');
    };
    const deleteUserProfile = (profileId: string) => {
        if (profileId === 'admin') return;
        const updated = profiles.filter(p => p.id !== profileId);
        setProfiles(updated);
        localStorage.setItem('cinevault_profiles', JSON.stringify(updated));
    };

    if (mode === 'info') {
        const topOrdered = [...movies].sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0)).slice(0, 5);

        return (
            <div className="p-4 md:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <h2 className="text-3xl font-bold mb-8 text-white flex items-center gap-3">
                    <Info className="text-netflix-red" /> Collection Metrics
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="glass-dark p-6 rounded-2xl border border-white/5 flex items-center gap-5">
                        <div className="w-12 h-12 bg-netflix-red/20 rounded-xl flex items-center justify-center">
                            <Database className="text-netflix-red" size={24} />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider">Total Library</p>
                            <p className="text-3xl font-bold text-white">{movies.length}</p>
                        </div>
                    </div>
                    <div className="glass-dark p-6 rounded-2xl border border-white/5 flex items-center gap-5">
                        <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <Users className="text-blue-500" size={24} />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider">User Profiles</p>
                            <p className="text-3xl font-bold text-white">{profiles.length}</p>
                        </div>
                    </div>
                    <div className="glass-dark p-6 rounded-2xl border border-white/5 flex items-center gap-5">
                        <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                            <TrendingUp className="text-green-500" size={24} />
                        </div>
                        <div>
                            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider">Total Orders</p>
                            <p className="text-3xl font-bold text-white">{movies.reduce((acc, m) => acc + (m.orderCount || 0), 0)}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="glass-dark p-8 rounded-2xl border border-white/5">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            Most Ordered
                        </h3>
                        <div className="space-y-4">
                            {topOrdered.map((m, i) => (
                                <div key={m.title} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex items-center gap-4">
                                        <span className="text-zinc-600 font-bold text-xl w-6">{i + 1}</span>
                                        <div>
                                            <p className="font-bold text-white">{m.title}</p>
                                            <p className="text-xs text-zinc-500 uppercase">{m.genre.split(', ')[0]} • {m.format}</p>
                                        </div>
                                    </div>
                                    <span className="text-netflix-red font-bold">{m.orderCount || 0} orders</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-12">
            {successMessage && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] bg-green-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-8 duration-500">
                    <Check size={20} /> {successMessage}
                </div>
            )}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <SettingsIcon className="text-netflix-red" /> Settings
                    </h2>
                    <p className="text-zinc-500 mt-1">Manage library, profiles and preferences</p>
                </div>
                <button
                    onClick={() => setShowAddMenu(true)}
                    className="w-full md:w-auto bg-netflix-red text-white px-8 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-500/20"
                >
                    <Plus size={20} /> Add New Movie
                </button>
            </div>

            <div className="space-y-8">
                <div className="glass-dark rounded-2xl border border-white/5 overflow-hidden">
                    <div
                        onClick={() => setIsLibraryExpanded(!isLibraryExpanded)}
                        className="p-6 bg-white/5 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center cursor-pointer hover:bg-white/10 transition gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <Database size={20} className={cn("text-netflix-red transition-transform duration-300", isLibraryExpanded ? "" : "-rotate-90")} />
                            <h3 className="font-bold text-lg">Manage Library</h3>
                        </div>
                        <div className="flex items-center gap-6 w-full md:w-auto">
                            <div className="flex bg-zinc-900/50 p-1 rounded-lg border border-white/5">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setSortBy('alphabetical'); }}
                                    className={cn("px-3 py-1 rounded text-[10px] font-black uppercase tracking-tighter transition", sortBy === 'alphabetical' ? "bg-white text-black" : "text-zinc-500 hover:text-white")}
                                >
                                    A-Z
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setSortBy('date'); }}
                                    className={cn("px-3 py-1 rounded text-[10px] font-black uppercase tracking-tighter transition", sortBy === 'date' ? "bg-white text-black" : "text-zinc-500 hover:text-white")}
                                >
                                    Latest
                                </button>
                            </div>
                            <div className="text-xs text-zinc-500 font-bold whitespace-nowrap">{movies.length} movies</div>
                            <ChevronDown className={cn("w-5 h-5 text-zinc-500 transition-transform duration-300", isLibraryExpanded ? "rotate-180" : "")} />
                        </div>
                    </div>

                    <AnimatePresence>
                        {isLibraryExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-black bg-zinc-900/80">
                                            <tr>
                                                <th className="px-6 py-4">Title</th>
                                                <th className="px-6 py-4">Genre</th>
                                                <th className="px-6 py-4">Type</th>
                                                <th className="px-6 py-4">Qty</th>
                                                <th className="px-6 py-4 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-sm">
                                            {[...movies].sort((a, b) => {
                                                if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
                                                return 0; // Keeping original order (which is likely additive order) for 'date'
                                            }).map(m => (
                                                <tr key={`${m.title}-${m.format}`} className="hover:bg-white/5 transition group">
                                                    <td className="px-6 py-4 font-bold text-white">{m.title}</td>
                                                    <td className="px-6 py-4 text-zinc-500">{m.genre.split(', ')[0]}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={cn(
                                                            "px-2 py-0.5 rounded-md text-[10px] font-black border uppercase",
                                                            m.format === 'Blu-Ray' ? "border-blue-500/30 text-blue-400 bg-blue-500/5 px-3" : "border-white/20 text-white bg-white/5"
                                                        )}>
                                                            {m.format}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-zinc-500 font-bold">{m.quantity}</td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button
                                                            onClick={() => setMovieToDelete(m)}
                                                            className="p-2 text-zinc-600 hover:text-netflix-red hover:bg-red-500/10 rounded-lg transition"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Manage Profiles Section */}
                <div className="glass-dark rounded-2xl border border-white/5 overflow-hidden">
                    <div
                        onClick={() => setIsProfilesExpanded(!isProfilesExpanded)}
                        className="p-6 bg-white/5 border-b border-white/10 flex justify-between items-center cursor-pointer hover:bg-white/10 transition"
                    >
                        <div className="flex items-center gap-3">
                            <Users size={20} className={cn("text-blue-500 transition-transform duration-300", isProfilesExpanded ? "" : "-rotate-90")} />
                            <h3 className="font-bold text-lg">Manage Profiles</h3>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-xs text-zinc-500 font-bold">{profiles.length} total profiles</div>
                            <ChevronDown className={cn("w-5 h-5 text-zinc-500 transition-transform duration-300", isProfilesExpanded ? "rotate-180" : "")} />
                        </div>
                    </div>

                    <AnimatePresence>
                        {isProfilesExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="p-6 space-y-8"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {profiles.map(p => (
                                        <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition group">
                                            <div className="flex items-center gap-4">
                                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shadow-lg", p.color)}>
                                                    <Users size={20} className="text-white drop-shadow" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white">{p.name}</p>
                                                    <p className="text-[10px] text-zinc-500 uppercase font-black">{p.isAdmin ? 'System Admin' : 'Family Member'}</p>
                                                </div>
                                            </div>
                                            {!p.isAdmin && (
                                                <button onClick={() => deleteUserProfile(p.id)} className="p-2 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition">
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-8 border-t border-white/5">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4">Add New Profile</h4>
                                    <div className="flex flex-col md:flex-row gap-4">
                                        <input
                                            type="text"
                                            value={newProfileName}
                                            onChange={(e) => setNewProfileName(e.target.value)}
                                            placeholder="Enter profile name..."
                                            className="flex-1 bg-zinc-900/80 border border-white/10 rounded-xl p-4 text-white font-bold outline-none focus:border-blue-500 transition"
                                        />
                                        <button onClick={addProfile} className="bg-white text-black px-8 py-4 rounded-xl font-black hover:bg-blue-500 hover:text-white transition shadow-xl active:scale-95">
                                            Create Profile
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {showAddMenu && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowAddMenu(false)} />
                    <div className="relative w-full max-w-2xl glass-dark rounded-2xl p-8 max-h-[85vh] overflow-y-auto border border-white/10 shadow-3xl">
                        <button
                            onClick={() => { setShowAddMenu(false); setAddMode(null); }}
                            className="absolute top-6 right-6 text-zinc-500 hover:text-white transition"
                        >
                            <X size={28} />
                        </button>

                        <div className="mb-10 flex flex-col items-center">
                            <span className="text-[10px] text-zinc-500 mb-3 uppercase tracking-[0.3em] font-black">Medium Format</span>
                            <div className="flex bg-zinc-900/50 p-1 rounded-xl border border-white/5">
                                <button
                                    onClick={() => setFormat('DVD')}
                                    className={cn(
                                        "px-8 py-2.5 rounded-lg font-bold transition-all text-sm",
                                        format === 'DVD' ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-white"
                                    )}
                                >
                                    DVD
                                </button>
                                <button
                                    onClick={() => setFormat('Blu-Ray')}
                                    className={cn(
                                        "px-8 py-2.5 rounded-lg font-bold transition-all text-sm",
                                        format === 'Blu-Ray' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-zinc-500 hover:text-white"
                                    )}
                                >
                                    Blu-Ray
                                </button>
                            </div>
                        </div>

                        {!addMode ? (
                            <div className="grid grid-cols-2 gap-8 py-4">
                                <button
                                    onClick={() => setAddMode('scan')}
                                    className="flex flex-col items-center gap-6 p-10 rounded-2xl border-2 border-zinc-800 hover:border-netflix-red hover:bg-red-500/5 transition group"
                                >
                                    <div className="w-16 h-16 bg-netflix-red/20 rounded-2xl flex items-center justify-center transition group-hover:scale-110">
                                        <Camera size={36} className="text-netflix-red" />
                                    </div>
                                    <span className="text-xl font-bold text-white">Scan Cover</span>
                                </button>
                                <button
                                    onClick={() => setAddMode('manual')}
                                    className="flex flex-col items-center gap-6 p-10 rounded-2xl border-2 border-zinc-800 hover:border-netflix-red hover:bg-red-500/5 transition group"
                                >
                                    <div className="w-16 h-16 bg-netflix-red/20 rounded-2xl flex items-center justify-center transition group-hover:scale-110">
                                        <Search size={36} className="text-netflix-red" />
                                    </div>
                                    <span className="text-xl font-bold text-white">Manual Entry</span>
                                </button>
                            </div>
                        ) : addMode === 'scan' ? (
                            <div className="space-y-6">
                                <h3 className="text-2xl font-bold text-white">Scan Cover</h3>
                                <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-inner border border-white/5">
                                    {capturedImage ? (
                                        <div className="relative w-full h-full">
                                            <Image src={capturedImage} alt="Captured" fill className="object-cover" />
                                            {isScanning && (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
                                                    <Loader2 size={48} className="animate-spin text-netflix-red" />
                                                    <p className="mt-4 font-black text-white uppercase tracking-widest">{status}</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <Webcam
                                            ref={webcamRef}
                                            screenshotFormat="image/jpeg"
                                            className="w-full h-full object-cover"
                                            videoConstraints={{ facingMode }}
                                        />
                                    )}

                                    {!capturedImage && (
                                        <button
                                            onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
                                            className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full backdrop-blur-md border border-white/20 transition-all active:scale-90"
                                            title="Switch Camera"
                                        >
                                            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-switch-camera"><path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" /><path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" /><circle cx="12" cy="12" r="3" /><path d="m18 22-3-3 3-3" /><path d="m6 2-3 3 3 3" /></svg>
                                        </button>
                                    )}
                                </div>

                                {capturedImage && !isScanning ? (
                                    <button
                                        onClick={() => { setCapturedImage(null); setAddMode('scan'); }}
                                        className="w-full bg-zinc-800 text-white py-4 rounded-xl font-bold border border-white/10 hover:bg-zinc-700 transition"
                                    >
                                        Retake Photo
                                    </button>
                                ) : (
                                    <button
                                        disabled={isScanning}
                                        onClick={captureAndScan}
                                        className="w-full bg-netflix-red text-white py-4 rounded-xl font-bold shadow-lg shadow-red-500/20 hover:scale-[1.02] active:scale-95 transition flex items-center justify-center gap-2"
                                    >
                                        <Camera size={20} /> Capture & Analyze
                                    </button>
                                )}
                                <button onClick={() => setAddMode(null)} className="w-full text-zinc-500 font-bold hover:text-white transition">Back</button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <h3 className="text-2xl font-bold text-white">Movie Search</h3>
                                <div className="relative">
                                    <Search className="absolute left-4 top-4 text-zinc-500" />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => handleManualSearch(e.target.value)}
                                        className="w-full bg-zinc-900 border-2 border-zinc-800 p-4 pl-12 rounded-xl focus:outline-none focus:border-netflix-red text-white"
                                        placeholder="Add from TMDb database..."
                                        autoFocus
                                    />
                                </div>

                                <div className="space-y-3 max-h-[40vh] overflow-y-auto no-scrollbar">
                                    {loading && <Loader2 className="animate-spin mx-auto text-netflix-red my-8" />}
                                    {searchResults.map((m) => {
                                        const posterUrl = getImageUrl(m.poster_path);
                                        return (
                                            <div key={m.id} className="flex gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition group items-center border border-transparent hover:border-white/10">
                                                <div className="relative w-12 h-16 flex-shrink-0 bg-zinc-800 rounded-lg overflow-hidden">
                                                    {posterUrl ? (
                                                        <Image src={posterUrl} alt={m.title} fill className="object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-[8px] text-zinc-600 font-bold">NO POSTER</div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-white truncate">{m.title}</h4>
                                                    <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">
                                                        {m.release_date?.split('-')[0]} • {m.genre_ids?.map(id => GENRE_MAP[id]).filter(Boolean).slice(0, 2).join(', ') || 'Various'}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => addMovieToStore(m)}
                                                    className="bg-white text-black px-5 py-2 rounded-lg font-bold hover:bg-netflix-red hover:text-white transition shadow-sm"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                                <button onClick={() => setAddMode(null)} className="w-full text-zinc-500 font-bold hover:text-white transition">Back</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Deletion Confirmation Modal */}
            <AnimatePresence>
                {movieToDelete && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMovieToDelete(null)}
                            className="absolute inset-0 bg-black/95 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-md glass-dark rounded-3xl p-10 border border-white/10 shadow-3xl text-center"
                        >
                            <div className="w-20 h-20 bg-red-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Trash2 size={40} className="text-red-500" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-2 tracking-tighter">Remove Movie?</h3>
                            <p className="text-zinc-500 mb-8 font-medium">Are you sure you want to remove <span className="text-white font-bold">"{movieToDelete.title}"</span> from your physical library?</p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={deleteMovieFromStore}
                                    disabled={loading}
                                    className="w-full bg-red-600 text-white py-4 rounded-xl font-black text-lg hover:bg-red-700 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                                >
                                    {loading ? 'Removing...' : 'Confirm Removal'}
                                </button>
                                <button
                                    onClick={() => setMovieToDelete(null)}
                                    className="w-full bg-zinc-900 text-zinc-400 py-4 rounded-xl font-bold hover:text-white transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
