export default function Manga() {
    return (
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-semibold mb-6">Manga Collection</h2>
  
        <div className="border p-4 rounded-lg">
          <h3 className="text-xl">Shadow Manga Vol 1</h3>
          <p className="text-zinc-400">January 2025 Edition</p>
  
          <div className="mt-4 flex gap-4">
            <button className="px-4 py-2 bg-white text-black rounded">
              Read
            </button>
            <button className="px-4 py-2 border rounded">
              Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  }
  