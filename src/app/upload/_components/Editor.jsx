import { useState } from "react";
import { profileAuthor } from "@/lib/author.mjs";
export default function Editor({
  kind,
  record,
  story,
  onSave,
  onCancel,
  busy,
  progress,
}) {
  const [author, setAuthor] = useState(record?.author ?? "");
  const isStory = kind === "story";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(new FormData(event.currentTarget));
      }}
    >
      <h2>
        {record ? "Edit" : "New"} {kind}
      </h2>
      {!isStory && (
        <p>
          For <strong>{story.title}</strong> &middot;{" "}
          {record?.volumeId || "Automatically numbered"}
        </p>
      )}
      <label>
        Title
        <input
          autoFocus
          name="title"
          required
          pattern=".*\S.*"
          defaultValue={record?.title}
        />
      </label>
      {isStory ? (
        <>
          <label>
            Author
            <input
              name="author"
              required
              pattern=".*\S.*"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </label>
          {profileAuthor.test(author) ? (
            <p className="text-sm">
              This author links to the local Author page.
            </p>
          ) : (
            <label>
              Wikipedia article (optional)
              <input
                type="url"
                name="authorUrl"
                placeholder="https://en.wikipedia.org/wiki/..."
                defaultValue={record?.authorUrl}
              />
              <span className="text-sm font-normal">
                Leave blank to search Wikipedia by author name.
              </span>
            </label>
          )}
          <label>
            Description
            <textarea
              name="description"
              rows={4}
              defaultValue={record?.description}
            />
          </label>
          <label>
            Status
            <select name="status" defaultValue={record?.status || "ongoing"}>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        </>
      ) : (
        <>
          <label>
            Volume description
            <textarea
              name="description"
              rows={4}
              defaultValue={record?.description}
            />
          </label>
          <label>
            {record ? "Replace cover (optional)" : "Cover image"}
            <input
              type="file"
              name="coverFile"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              required={!record}
            />
          </label>
          <label>
            {record?.pdfUrl
              ? "Replace PDF (leave blank to keep current PDF)"
              : "PDF (required, up to 4 GiB)"}
            <input
              type="file"
              accept="application/pdf"
              name="pdfFile"
              required={!record?.pdfUrl}
            />
          </label>
        </>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit">
          {busy
            ? progress !== null && progress < 100
              ? "Uploading PDF " + progress + "%"
              : "Saving..."
            : record
              ? "Save changes"
              : "Create " + kind}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
