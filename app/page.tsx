import Link from 'next/link';

export default function Home(){

  return (

        <main className="flex flex-col items-center justify-center min-h-screen p-8">
      <h1 className="text-5xl font-bold mb-4">Loom Clone</h1>
      <p className="text-lg mb-6 text-center max-w-xl">
        Record your screen and camera with ease, share with a simple link, and favorite important looms.
      </p>
      <div className="space-x-4">
        <Link href="/signup">
          <button className="bg-indigo-500 text-white font-bold px-6 py-2 rounded hover:cursor-pointer hover:bg-indigo-600">Sign Up</button>
        </Link>
        <Link href="/login">
          <button className="bg-slate-800 text-white font-bold px-6 py-2 rounded hover:cursor-pointer hover:bg-slate-950">Login</button>
        </Link>
      </div>
    </main>
  );
}