"use client";

import { useEffect, useState } from 'react';
import { Bell, Search, ShoppingBasket, LogOut, LayoutGrid, Settings, Edit2, History, Trash2, User as UserIcon, Menu, X, Disc, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserProfile, Notification } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
    onBasketClick: () => void;
    basketCount: number;
    onInfoTabClick: () => void;
    onHomeClick: () => void;
    onLibraryClick: () => void;
    onSearchClick: () => void;
    onSettingsClick: () => void;
    user: UserProfile | null;
    onLogout: () => void;
    activeTab: 'home' | 'library' | 'info' | 'settings';
    notifications: Notification[];
    onNotificationRead: (id: string, clear?: boolean) => void;
    onAdminMarkDone: (orderId: string, notificationId: string) => void;
    onProfileEditClick: () => void;
    onOrderHistoryClick: () => void;
}

export function Navbar({
    onBasketClick,
    basketCount,
    onInfoTabClick,
    onHomeClick,
    onLibraryClick,
    onSearchClick,
    onSettingsClick,
    user,
    onLogout,
    activeTab,
    notifications,
    onNotificationRead,
    onAdminMarkDone,
    onProfileEditClick,
    onOrderHistoryClick
}: NavbarProps) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 0);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!user) return null;

    const filteredNotifications = notifications.filter(n =>
        user.isAdmin || n.targetUserId === user.id || !n.targetUserId
    );

    const unreadCount = filteredNotifications.filter(n => !n.read).length;

    return (
        <nav
            className={cn(
                'fixed top-0 z-[80] w-full px-4 py-4 transition-all duration-500 md:px-12 md:py-6 flex items-center justify-between',
                isScrolled || showProfileMenu || showNotifications ? 'bg-[#141414] shadow-md border-b border-white/5' : 'bg-transparent'
            )}
        >
            <div className="flex items-center gap-4 md:gap-8">
                <div className="lg:hidden">
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="text-white p-2 hover:bg-white/10 rounded-lg transition"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                <h1
                    onClick={() => { onHomeClick(); setIsMobileMenuOpen(false); }}
                    className="text-netflix-red text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tighter cursor-pointer select-none"
                >
                    CINEVAULT
                </h1>

                <ul className="hidden lg:flex items-center gap-5 text-sm font-medium text-zinc-300">
                    <li
                        onClick={onHomeClick}
                        className={cn("hover:text-white cursor-pointer transition", activeTab === 'home' && "text-white font-bold")}
                    > Home
                    </li>
                    <li
                        onClick={onLibraryClick}
                        className={cn("hover:text-white cursor-pointer transition", activeTab === 'library' && "text-white font-bold")}
                    > Library
                    </li>
                    <li
                        onClick={onInfoTabClick}
                        className={cn("hover:text-white cursor-pointer transition", activeTab === 'info' && "text-white font-bold")}
                    > Info
                    </li>
                </ul>
            </div>

            <div className="flex items-center gap-6">
                <Search
                    onClick={onSearchClick}
                    className="text-white w-6 h-6 cursor-pointer hover:text-netflix-red transition"
                />

                <div className="relative cursor-pointer" onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowProfileMenu(false);
                    setIsMobileMenuOpen(false);
                }}>
                    <Bell className="text-white w-6 h-6 hover:text-netflix-red transition" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-netflix-red rounded-full text-[10px] flex items-center justify-center font-bold text-white ring-2 ring-[#141414]">
                            {unreadCount}
                        </span>
                    )}

                    <AnimatePresence>
                        {showNotifications && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="fixed inset-x-4 md:absolute md:inset-auto md:right-0 mt-4 md:w-80 glass-dark rounded-xl shadow-2xl p-4 z-[100] border border-white/10"
                            >
                                <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
                                    <h3 className="text-white font-bold">Notifications</h3>
                                    <button onClick={() => setShowNotifications(false)} className="text-zinc-500 hover:text-white"><LogOut size={16} className="rotate-180" /></button>
                                </div>
                                <div className="max-h-96 overflow-y-auto space-y-3 no-scrollbar">
                                    {filteredNotifications.length === 0 ? (
                                        <p className="text-center text-zinc-500 py-8 text-sm italic">No notifications yet.</p>
                                    ) : (
                                        filteredNotifications.map(n => (
                                            <div
                                                key={n.id}
                                                onClick={() => {
                                                    onNotificationRead(n.id);
                                                    if (window.innerWidth < 1024) setShowNotifications(false);
                                                }}
                                                className={cn(
                                                    "p-3 rounded-lg border text-sm transition cursor-pointer relative group/item",
                                                    n.read ? "bg-white/5 border-transparent text-zinc-400" : "bg-red-500/10 border-red-500/20 text-white"
                                                )}
                                            >
                                                <div className="flex justify-between items-start gap-2 mb-1">
                                                    <p className="flex-1 pr-6">{n.message}</p>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onNotificationRead(n.id, true);
                                                            if (window.innerWidth < 1024) setShowNotifications(false);
                                                        }}
                                                        className="absolute top-3 right-3 text-zinc-600 hover:text-white transition p-1 opacity-0 group-hover/item:opacity-100"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>

                                                {user.isAdmin && n.type === 'order' && n.items && (
                                                    <div className="mt-2 text-[10px] text-zinc-500 bg-white/5 p-2 rounded border border-white/5 space-y-1">
                                                        <p className="font-bold text-zinc-400 uppercase tracking-widest text-[8px]">Ordered Items:</p>
                                                        <p className="line-clamp-2">{n.items.join(', ')}</p>
                                                        {n.orderId && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onAdminMarkDone(n.orderId!, n.id);
                                                                    if (window.innerWidth < 1024) setShowNotifications(false);
                                                                }}
                                                                className="mt-2 w-full bg-green-500/20 hover:bg-green-500/30 text-green-400 px-2 py-1.5 rounded text-[9px] font-black uppercase transition-all"
                                                            >
                                                                Mark as Completed
                                                            </button>
                                                        )}
                                                    </div>
                                                )}

                                                <span className="text-[10px] text-zinc-500 mt-1 block">
                                                    {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {user.isAdmin ? (
                    <div
                        onClick={onSettingsClick}
                        className={cn(
                            "relative cursor-pointer group p-1.5 rounded-lg border border-transparent transition-all",
                            activeTab === 'settings' ? "bg-netflix-red border-red-400" : "hover:bg-white/5"
                        )}
                    >
                        <Settings className={cn("w-6 h-6 transition-transform group-hover:rotate-90 duration-500", activeTab === 'settings' ? "text-white" : "text-zinc-400 group-hover:text-white")} />
                    </div>
                ) : (
                    <div className="relative cursor-pointer group" onClick={onBasketClick}>
                        <ShoppingBasket className="text-white w-7 h-7 hover:text-netflix-red transition" />
                        {basketCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-netflix-red text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full ring-2 ring-[#141414]">
                                {basketCount}
                            </span>
                        )}
                    </div>
                )}

                <div className="relative">
                    <button
                        onClick={() => {
                            setShowProfileMenu(!showProfileMenu);
                            setShowNotifications(false);
                            setIsMobileMenuOpen(false);
                        }}
                        className={cn(
                            "w-8 h-8 rounded flex items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 border-2",
                            user.isAdmin ? "border-netflix-red" : "border-transparent",
                            user.color
                        )}
                    >
                        <UserIcon className="text-white/40 w-5 h-5" />
                    </button>

                    <AnimatePresence>
                        {showProfileMenu && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                onMouseLeave={() => setShowProfileMenu(false)}
                                className="absolute right-0 mt-2 w-64 glass-dark rounded-xl shadow-2xl p-2 z-[100] border border-white/10"
                            >
                                <div className="p-4 border-b border-white/10 mb-2 flex items-center gap-3">
                                    <div className={cn("w-10 h-10 rounded flex items-center justify-center", user.color)}>
                                        <UserIcon className="text-white/20 w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-white font-bold truncate max-w-[120px]">{user.name}</p>
                                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                                            {user.isAdmin ? 'Administrator' : 'Profile'}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    {!user.isAdmin && (
                                        <button
                                            onClick={onOrderHistoryClick}
                                            className="flex items-center gap-3 w-full p-2.5 text-sm text-zinc-300 hover:bg-white/10 rounded-lg transition group"
                                        >
                                            <History size={16} className="group-hover:text-netflix-red transition" /> Order History
                                        </button>
                                    )}
                                    <button
                                        onClick={onProfileEditClick}
                                        className="flex items-center gap-3 w-full p-2.5 text-sm text-zinc-300 hover:bg-white/10 rounded-lg transition group"
                                    >
                                        <Edit2 size={16} className="group-hover:text-netflix-red transition" /> Profile Details
                                    </button>
                                    <div className="pt-2 mt-2 border-t border-white/10">
                                        <button
                                            onClick={onLogout}
                                            className="flex items-center gap-3 w-full p-2.5 text-sm text-netflix-red hover:bg-red-500/10 rounded-lg transition"
                                        >
                                            <LogOut size={16} /> Logout
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: -100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        className="fixed inset-0 top-[72px] bg-[#141414] z-[70] lg:hidden overflow-y-auto"
                    >
                        <div className="p-6 space-y-8">
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Navigation</h3>
                                <ul className="space-y-2">
                                    <li
                                        onClick={() => { onHomeClick(); setIsMobileMenuOpen(false); }}
                                        className={cn("p-4 rounded-xl flex items-center gap-4 text-lg font-bold transition",
                                            activeTab === 'home' ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
                                        )}
                                    >
                                        <UserIcon size={20} /> Home
                                    </li>
                                    <li
                                        onClick={() => { onLibraryClick(); setIsMobileMenuOpen(false); }}
                                        className={cn("p-4 rounded-xl flex items-center gap-4 text-lg font-bold transition",
                                            activeTab === 'library' ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
                                        )}
                                    >
                                        <Disc size={20} /> Library
                                    </li>
                                    <li
                                        onClick={() => { onInfoTabClick(); setIsMobileMenuOpen(false); }}
                                        className={cn("p-4 rounded-xl flex items-center gap-4 text-lg font-bold transition",
                                            activeTab === 'info' ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
                                        )}
                                    >
                                        <Info size={20} /> Info
                                    </li>
                                </ul>
                            </div>

                            {user.isAdmin && (
                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Admin</h3>
                                    <button
                                        onClick={() => { onSettingsClick(); setIsMobileMenuOpen(false); }}
                                        className={cn("w-full p-4 rounded-xl flex items-center gap-4 text-lg font-bold transition",
                                            activeTab === 'settings' ? "bg-netflix-red text-white" : "text-zinc-400 hover:text-white bg-white/5"
                                        )}
                                    >
                                        <Settings size={20} /> Settings
                                    </button>
                                </div>
                            )}

                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Account</h3>
                                <div className="space-y-2">
                                    {!user.isAdmin && (
                                        <button
                                            onClick={() => { onOrderHistoryClick(); setIsMobileMenuOpen(false); }}
                                            className="w-full p-4 rounded-xl flex items-center gap-4 text-lg font-bold text-zinc-400 hover:text-white transition"
                                        >
                                            <History size={20} /> Order History
                                        </button>
                                    )}
                                    <button
                                        onClick={() => { onProfileEditClick(); setIsMobileMenuOpen(false); }}
                                        className="w-full p-4 rounded-xl flex items-center gap-4 text-lg font-bold text-zinc-400 hover:text-white transition"
                                    >
                                        <Edit2 size={20} /> Profile Details
                                    </button>
                                    <button
                                        onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                                        className="w-full p-4 rounded-xl flex items-center gap-4 text-lg font-bold text-netflix-red hover:bg-red-500/10 transition"
                                    >
                                        <LogOut size={20} /> Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
