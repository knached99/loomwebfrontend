'use client';

import Link from 'next/link'; 
import LoomList from '../../components/LoomList';
import {useState, useEffect} from 'react'; 
import { getUserLooms } from '@/utils/api';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function Dashboard(){

    const [looms, setLooms] = useState([]);

    useEffect(() => {
        getUserLooms().then(setLooms);
    }, []);


    return (

        <ProtectedRoute>
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Looms</h2>
                <Link href="/record">
                    <button className="bg-indigo-500 text-white font-bold px-4 py-2 rounded">Create New Loom</button>
                </Link>
            </div>

            <LoomList looms={looms} />
        </div>
        </ProtectedRoute>
    );

}