'use client';

import {useState, useEffect} from 'react'; 
import {getFavoriteLooms} from '@/utils/api'; 
import LoomList from '@/components/LoomList';

export default function FavoritesPage(){

    const [favoriteLooms, setFavoriteLooms] = useState([]);

    useEffect(() => {
        
        getFavoriteLooms().then(setFavoriteLooms);
    }, []);


    return (

        <div className="p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-4">Favorite Looms</h2>
            <LooomList looms={favoriteLooms} />
        </div>
    );
}