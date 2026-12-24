import Image from "next/image";
export default function StoryPanel({
  story,
  changeEditor,
  remove,
  setPreview,
}) {
  return (
    <>
      <h2>{story.title}</h2>
      <p className="mt-2">
        By {story.author} &middot; {story.status}
      </p>
      <p className="my-4 whitespace-pre-line">{story.description}</p>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => changeEditor({ kind: "story", record: story })}>
          Edit story
        </button>
        <button onClick={() => remove()}>Delete story</button>
      </div>
      <div className="flex items-center justify-between gap-2 mt-9 mb-4 flex-wrap">
        <h2>Volumes ({story.volumes.length})</h2>
        <button onClick={() => changeEditor({ kind: "volume" })}>
          + Add volume
        </button>
      </div>
      {!story.volumes.length && <p>No volumes yet.</p>}
      {story.volumes.map((v) => (
        <article key={v._id}>
          <Image
            unoptimized
            width={60}
            height={80}
            className="h-20 object-cover"
            src={v.coverImage}
            alt=""
          />
          <div className="flex-1 min-w-28">
            <strong>
              {v.volumeId} &middot; {v.title}
            </strong>
            {v.description && (
              <p className="whitespace-pre-line text-sm">{v.description}</p>
            )}
            <div>
              {v.pdfUrl ? (
                <button onClick={() => setPreview(v)}>View PDF</button>
              ) : (
                "No PDF"
              )}
            </div>
          </div>
          <button onClick={() => changeEditor({ kind: "volume", record: v })}>
            Edit
          </button>
          <button onClick={() => remove(v)}>Delete</button>
        </article>
      ))}
    </>
  );
}
