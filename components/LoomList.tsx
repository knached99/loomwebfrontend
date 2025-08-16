import VideoCard from "./VideoCard";

export default function LoomList({ looms }: any) {
    // Patch loom.url if it starts with /uploads/
    const patchedLooms = looms.map((loom: any) => {
        if (loom.url && loom.url.startsWith('/uploads/')) {
            return { ...loom, url: `http://localhost:8080${loom.url}` };
        }
        return loom;
    });
    return (
        <div>
            {patchedLooms.map((loom: any, idx: number) => (
                <VideoCard key={loom.loomID || loom.id || idx} loom={loom} />
            ))}
        </div>
    );
}