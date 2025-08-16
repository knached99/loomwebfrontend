'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setToken } from '../utils/auth';

interface Props {
    type: 'login' | 'signup'
}


export default function AuthForm({ type }: Props) {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        try {
            const res = await fetch(`http://localhost:8080/api/${type}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Something went wrong');
            }

            // JWT handling disabled
            if (type === 'login') {
                router.push('/dashboard');
            }
        } catch (err: any) {
            setError(err.message);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-6 rounded shadow">
            <h2 className="text-2xl font-bold mb-4">{type === 'login' ? 'Login' : 'Sign Up'}</h2>
            {error && <div className="mb-4 text-red-600">{error}</div>}
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full mb-4 p-2 border rounded"
                required
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full mb-4 p-2 border rounded"
                required
            />
            <button
                type="submit"
                className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
            >
                {type === 'login' ? 'Login' : 'Sign Up'}
            </button>
        </form>
    );
}