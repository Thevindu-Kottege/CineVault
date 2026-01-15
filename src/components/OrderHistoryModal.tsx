"use client";

import { X, Calendar, Package, ShoppingBag, Clock } from 'lucide-react';
import { UserProfile, Order } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface OrderHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: UserProfile;
}

export function OrderHistoryModal({ isOpen, onClose, user }: OrderHistoryModalProps) {
    if (!isOpen) return null;

    const orders = user.orderHistory || [];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/90 backdrop-blur-md"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-3xl max-h-[85vh] glass-dark rounded-3xl p-6 md:p-10 border border-white/10 shadow-3xl flex flex-col"
                >
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-tighter">Order History</h2>
                            <p className="text-zinc-500 text-sm mt-1 uppercase tracking-widest font-bold">Past requests for {user.name}</p>
                        </div>
                        <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition">
                            <X size={28} className="text-zinc-500" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
                        {orders.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-zinc-500">
                                <ShoppingBag size={64} className="mb-4 opacity-20" />
                                <p className="text-xl font-bold">No orders placed yet.</p>
                                <p className="text-sm mt-2">Start adding movies to your basket!</p>
                            </div>
                        ) : (
                            orders.map((order) => (
                                <div key={order.id} className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-all">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-netflix-red/10 p-3 rounded-xl">
                                                <Package className="text-netflix-red" size={24} />
                                            </div>
                                            <div>
                                                <p className="font-black text-white">{order.id}</p>
                                                <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold uppercase tracking-wider mt-1">
                                                    <Calendar size={12} /> {new Date(order.date).toLocaleDateString()}
                                                    <span className="mx-2">•</span>
                                                    <Clock size={12} /> {new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                        <span className={cn(
                                            "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tighter",
                                            order.status === 'Completed' ? "bg-green-500/20 text-green-500" : "bg-blue-500/20 text-blue-500"
                                        )}>
                                            {order.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {order.items.map((item, idx) => (
                                            <div key={`${item.title}-${idx}`} className="flex items-center gap-4 bg-black/40 p-3 rounded-xl border border-white/5">
                                                <div className="relative w-10 h-14 bg-zinc-800 rounded-lg overflow-hidden flex-shrink-0">
                                                    <Image src={item.posterUrl || '/placeholder.jpg'} alt={item.title} fill className="object-cover" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-white text-sm truncate">{item.title}</p>
                                                    <p className="text-[10px] text-zinc-500 font-black uppercase mt-0.5">{item.format}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
