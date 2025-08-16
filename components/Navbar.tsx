'use client'

import Link from 'next/link';

export default function Navbar(){

    return (

        <nav className="bg-slate-900 text-white p-4 flex justify-between items-center">
            <div className="text-xl font-bold">Loom Web</div>
            <div className="space-x-4">
            <Link href="/record" className="hover:underline">Record</Link>
            <Link href="/dashboard" className="hover:underline">Dashboard</Link>
             <Link href="/login" className="hover:underline">Login</Link>
            <Link href="/signup" className="hover:underline">Signup</Link>
            </div>
        </nav>
    );
}