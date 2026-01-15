"use client";

import { useState, useEffect } from 'react';
import { Plus, User, Lock, Loader2, Edit2, Check, X, Trash2, LayoutGrid } from 'lucide-react';
import { UserProfile } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProfileSelectorProps {
    onProfileSelect: (profile: UserProfile) => void;
}

const COLORS = [
    'bg-red-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600',
    'bg-purple-600', 'bg-pink-600', 'bg-orange-600', 'bg-zinc-600'
];

export function ProfileSelector({ onProfileSelect }: ProfileSelectorProps) {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [isManaging, setIsManaging] = useState(false);
    const [newProfileName, setNewProfileName] = useState('');
    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [password, setPassword] = useState('');
    const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem('cinevault_profiles');
        if (saved) {
            setProfiles(JSON.parse(saved));
        } else {
            const initial: UserProfile[] = [
                { id: 'admin', name: 'Admin', color: 'bg-zinc-800', isAdmin: true, orderHistory: [] }
            ];
            setProfiles(initial);
            localStorage.setItem('cinevault_profiles', JSON.stringify(initial));
        }
    }, []);

    const handleAddProfile = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProfileName.trim()) return;

        const newProfile: UserProfile = {
            id: Date.now().toString(),
            name: newProfileName,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            isAdmin: false,
            orderHistory: []
        };

        const updated = [...profiles, newProfile];
        setProfiles(updated);
        localStorage.setItem('cinevault_profiles', JSON.stringify(updated));
        setNewProfileName('');
        setIsAdding(false);
    };

    const handleUpdateProfile = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProfile || !editingProfile.name.trim()) return;

        const updated = profiles.map(p => p.id === editingProfile.id ? editingProfile : p);
        setProfiles(updated);
        localStorage.setItem('cinevault_profiles', JSON.stringify(updated));
        setEditingProfile(null);
    };

    const handleDeleteProfile = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (id === 'admin') return;
        const updated = profiles.filter(p => p.id !== id);
        setProfiles(updated);
        localStorage.setItem('cinevault_profiles', JSON.stringify(updated));
    };

    const handleProfileClick = (profile: UserProfile) => {
        if (isManaging) {
            if (profile.id !== 'admin') setEditingProfile(profile);
            return;
        }

        if (profile.isAdmin) {
            setShowAdminLogin(true);
        } else {
            onProfileSelect(profile);
        }
    };

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'admin123') {
            const admin = profiles.find(p => p.isAdmin);
            if (admin) onProfileSelect(admin);
        } else {
            alert('Incorrect password');
            setPassword('');
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-[#141414] flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tighter">CINEVAULT</h1>
                <h2 className="text-2xl md:text-4xl text-zinc-100/90 font-medium">Who's watching?</h2>
            </motion.div>

            <div className="flex flex-wrap justify-center gap-8 max-w-4xl">
                {profiles.map((profile) => (
                    <motion.div
                        key={profile.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        className="group flex flex-col items-center gap-4 cursor-pointer relative"
                        onClick={() => handleProfileClick(profile)}
                    >
                        <div className={cn(
                            "w-24 h-24 md:w-32 md:h-32 rounded-xl flex items-center justify-center transition-all duration-300 relative border-2",
                            profile.isAdmin ? "border-netflix-red" : "border-transparent",
                            isManaging && profile.id !== 'admin' ? "ring-4 ring-netflix-red ring-offset-4 ring-offset-[#141414]" : "group-hover:ring-4 group-hover:ring-white group-hover:ring-offset-4 group-hover:ring-offset-[#141414]",
                            profile.color
                        )}>
                            <LayoutGrid size={48} className="text-white/30" />
                            {isManaging && profile.id !== 'admin' && (
                                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                                    <Edit2 className="text-white" size={32} />
                                </div>
                            )}
                            {profile.isAdmin && <Lock className="absolute top-2 right-2 text-netflix-red" size={16} />}
                        </div>
                        <span className="text-zinc-500 text-lg md:text-xl font-medium group-hover:text-white transition">
                            {profile.name}
                        </span>
                    </motion.div>
                ))}

                {!isManaging && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        className="flex flex-col items-center gap-4 group"
                        onClick={() => setIsAdding(true)}
                    >
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl border-2 border-zinc-700 flex items-center justify-center group-hover:bg-zinc-800 transition-all">
                            <Plus size={48} className="text-zinc-700 group-hover:text-white" />
                        </div>
                        <span className="text-zinc-500 text-lg md:text-xl font-medium group-hover:text-white transition">Add Profile</span>
                    </motion.button>
                )}
            </div>

            <motion.button
                onClick={() => setIsManaging(!isManaging)}
                className="mt-16 bg-transparent border border-zinc-500 text-zinc-500 px-8 py-2 text-xl font-medium hover:text-white hover:border-white transition tracking-widest uppercase"
            >
                {isManaging ? 'Done' : 'Manage Profiles'}
            </motion.button>

            {/* Add Profile Modal */}
            <AnimatePresence>
                {isAdding && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setIsAdding(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md glass-dark p-8 rounded-2xl border border-white/10"
                        >
                            <h2 className="text-3xl font-bold text-white mb-8">Add Profile</h2>
                            <form onSubmit={handleAddProfile} className="space-y-6">
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Enter name"
                                    value={newProfileName}
                                    onChange={(e) => setNewProfileName(e.target.value)}
                                    className="w-full bg-zinc-800 border-none p-4 rounded text-white text-lg focus:ring-2 focus:ring-netflix-red outline-none"
                                />
                                <div className="flex gap-4">
                                    <button type="submit" className="flex-1 bg-white text-black font-bold py-3 px-6 hover:bg-zinc-200 transition">Continue</button>
                                    <button type="button" onClick={() => setIsAdding(false)} className="flex-1 bg-zinc-800 text-white font-bold py-3 px-6 hover:bg-zinc-700 transition">Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Profile Modal */}
            <AnimatePresence>
                {editingProfile && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setEditingProfile(null)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md glass-dark p-8 rounded-2xl border border-white/10"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-3xl font-bold text-white">Edit Profile</h2>
                                <button onClick={(e) => handleDeleteProfile(editingProfile.id, e)} className="text-zinc-500 hover:text-netflix-red transition p-2">
                                    <Trash2 size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleUpdateProfile} className="space-y-6">
                                <div className="flex justify-center mb-6">
                                    <div className={cn("w-24 h-24 rounded-lg flex items-center justify-center", editingProfile.color)}>
                                        <LayoutGrid size={48} className="text-white/30" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-3 mb-6">
                                    {COLORS.map(c => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setEditingProfile({ ...editingProfile, color: c })}
                                            className={cn("w-full aspect-square rounded transition border-4", c, editingProfile.color === c ? "border-white" : "border-transparent")}
                                        />
                                    ))}
                                </div>
                                <input
                                    autoFocus
                                    type="text"
                                    value={editingProfile.name}
                                    onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                                    className="w-full bg-zinc-800 border-none p-4 rounded text-white text-lg focus:ring-2 focus:ring-netflix-red outline-none"
                                />
                                <div className="flex gap-4">
                                    <button type="submit" className="flex-1 bg-white text-black font-bold py-3 px-6 hover:bg-zinc-200 transition flex items-center justify-center gap-2"><Check size={20} /> Save</button>
                                    <button type="button" onClick={() => setEditingProfile(null)} className="flex-1 bg-zinc-800 text-white font-bold py-3 px-6 hover:bg-zinc-700 transition">Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Admin Password Modal */}
            <AnimatePresence>
                {showAdminLogin && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setShowAdminLogin(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md glass-dark p-8 rounded-2xl border border-white/10"
                        >
                            <h2 className="text-3xl font-bold text-white mb-2">Admin Login</h2>
                            <p className="text-zinc-500 mb-8">Enter the master password to access this profile.</p>
                            <form onSubmit={handleAdminLogin} className="space-y-6">
                                <div className="relative">
                                    <Lock className="absolute left-4 top-4 text-zinc-500" />
                                    <input
                                        autoFocus
                                        type="password"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-zinc-800 border-none p-4 pl-12 rounded text-white text-lg focus:ring-2 focus:ring-netflix-red outline-none"
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <button type="submit" className="flex-1 bg-netflix-red text-white font-bold py-3 px-6 hover:bg-red-700 transition">Login</button>
                                    <button type="button" onClick={() => setShowAdminLogin(false)} className="flex-1 bg-zinc-800 text-white font-bold py-3 px-6 hover:bg-zinc-700 transition">Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
