import Image from "next/image";
import Link from "next/link";
export default function Archive({ releases }) {
  return (
    <section className="max-w-7xl mx-auto p-8 md:p-16 border-t-4 border-black">
      <div className="flex items-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-black uppercase italic sm:shrink-0">
          Complete Archive
        </h2>
        <div className="h-1 bg-black w-full ml-6" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {releases.map((volume) => (
          <div key={volume._id} className="group">
            <div className="relative aspect-[3/4] bg-zinc-50 border-4 border-black mb-4 overflow-hidden transition-all group-hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] group-hover:-translate-x-1 group-hover:-translate-y-1">
              {volume.coverImage ? (
                <Image
                  unoptimized
                  width={600}
                  height={800}
                  src={volume.coverImage}
                  alt={volume.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400 font-black text-4xl">
                    No Cover
                  </span>
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <span className="text-black font-black text-8xl select-none">
                  {volume.volumeNumber}
                </span>
              </div>

              <div className="absolute top-4 left-4 bg-black text-white px-2 py-1 text-[10px] font-bold z-20">
                {volume.storyId}
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-20">
                <span className="bg-white border-2 border-black px-2 py-1 text-[10px] font-black uppercase">
                  {volume.release}
                </span>
              </div>
            </div>

            <h3 className="text-lg font-black uppercase mb-1 group-hover:underline line-clamp-2">
              <Link
                href={"/manga/" + volume.storyId + "?volume=" + volume.volumeId}
              >
                {volume.title}
              </Link>
            </h3>
            <p className="text-xs font-bold text-gray-600 uppercase">
              {volume.storyTitle} • Vol {volume.volumeNumber}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
