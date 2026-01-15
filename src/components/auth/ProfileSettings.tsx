"use client";

import { useState } from 'react';
import { X, Save, Trash2, User, Palette, Check } from 'lucide-react';
import { UserProfile } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProfileSettingsProps {
    isOpen: boolean;
    onClose: () => void;
    user: UserProfile;
    onUpdate: (updated: UserProfile | null) => void;
}

const COLORS = [
    'bg-red-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600',
    'bg-purple-600', 'bg-pink-600', 'bg-orange-600', 'bg-zinc-600'
];

export function ProfileSettings({ isOpen, onClose, user, onUpdate }: ProfileSettingsProps) {
    const [name, setName] = useState(user.name);
    const [color, setColor] = useState(user.color);
    const [isDeleting, setIsDeleting] = useState(false);

    if (!isOpen) return null;

    const handleSave = () => {
        const updatedProfiles = JSON.parse(localStorage.getItem('cinevault_profiles') || '[]');
        const updatedUser = { ...user, name, color };
        const newList = updatedProfiles.map((p: UserProfile) => p.id === user.id ? updatedUser : p);

        localStorage.setItem('cinevault_profiles', JSON.stringify(newList));
        onUpdate(updatedUser);
    };

    const handleDelete = () => {
        if (user.isAdmin) {
            alert("Admin profile cannot be deleted.");
            return;
        }

        const updatedProfiles = JSON.parse(localStorage.getItem('cinevault_profiles') || '[]');
        const newList = updatedProfiles.filter((p: UserProfile) => p.id !== user.id);

        localStorage.setItem('cinevault_profiles', JSON.stringify(newList));
        onUpdate(null);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-lg glass-dark rounded-3xl p-8 border border-white/10 shadow-3xl"
                >
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-black text-white tracking-tighter">Edit Profile</h2>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
                            <X size={24} className="text-zinc-500" />
                        </button>
                    </div>

                    <div className="space-y-8">
                        <div className="flex flex-col items-center gap-6">
                            <div className={cn("w-24 h-24 rounded-2xl flex items-center justify-center shadow-2xl ring-4 ring-offset-4 ring-offset-black ring-white/10", color)}>
                                <User size={48} className="text-white/40" />
                            </div>
                            <div className="w-full">
                                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2 block">Display Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-xl p-4 text-white font-bold focus:border-netflix-red outline-none transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-4 block">Pick a Color</label>
                            <div className="grid grid-cols-4 gap-4">
                                {COLORS.map((c) => (
                                    <button
                                        key={c}
                                        onClick={() => setColor(c)}
                                        className={cn(
                                            "h-12 rounded-xl transition-all duration-300 flex items-center justify-center relative group",
                                            c,
                                            color === c ? "ring-2 ring-white scale-110 shadow-lg" : "opacity-40 hover:opacity-100"
                                        )}
                                    >
                                        {color === c && <Check size={20} className="text-white drop-shadow" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                            <button
                                onClick={handleSave}
                                className="w-full bg-white text-black py-4 rounded-xl font-black text-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl"
                            >
                                <Save size={20} /> Save Changes
                            </button>

                            {!user.isAdmin && (
                                <button
                                    onClick={() => setIsDeleting(!isDeleting)}
                                    className={cn(
                                        "w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                                        isDeleting ? "bg-red-600 text-white" : "text-zinc-500 hover:text-red-500"
                                    )}
                                >
                                    {isDeleting ? (
                                        <div className="flex items-center gap-4" onClick={(e) => { e.stopPropagation(); handleDelete(); }}>
                                            <Trash2 size={20} /> Confirm Delete?
                                        </div>
                                    ) : (
                                        <>
                                            <Trash2 size={20} /> Delete Profile
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
