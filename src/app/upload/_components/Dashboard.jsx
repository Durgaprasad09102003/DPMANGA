"use client";
import PdfReader from "@/components/reader/PdfReader";
import { useEffect, useState } from "react";
import StoryPanel from "./StoryPanel";
import toast from "react-hot-toast";
import { request, uploadPdf } from "../api";
import Editor from "./Editor";

export default function Dashboard() {
  const [progress, setProgress] = useState(null);
  const [preview, setPreview] = useState(null);
  const [stories, setStories] = useState(null);
  const [selected, setSelected] = useState(null);
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const story = stories?.find((item) => item._id === selected);
  useEffect(() => {
    let active = true;
    request("story?volumes=true")
      .then(({ stories }) => {
        if (active) {
          setStories(stories);
          setSelected(stories[0]?._id);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);

  async function perform(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setProgress(null);
      setBusy(false);
    }
  }
  function changeEditor(next = null) {
    setError("");
    setEditor(next);
  }
  function updateVolumes(volumes) {
    setStories(
      stories.map((item) => (item === story ? { ...story, volumes } : item)),
    );
  }
  function save(form) {
    perform(async () => {
      const { kind, record } = editor;
      const method = record ? "PUT" : "POST";
      if (kind === "story") {
        const body = Object.fromEntries(form);
        if (record) body.storyId = record.storyId;
        const { story: saved } = await request("story", method, body);
        setStories(
          record
            ? stories.map((item) =>
                item === record ? { ...saved, volumes: item.volumes } : item,
              )
            : [{ ...saved, volumes: [] }, ...stories],
        );
        setSelected(saved._id);
      } else {
        if (record) form.set("_id", record._id);
        else form.set("storyObjectId", story._id);
        await uploadPdf(form, setProgress);
        const { volume } = await request("volume", method, form);
        updateVolumes(
          record
            ? story.volumes.map((v) => (v === record ? volume : v))
            : [...story.volumes, volume],
        );
      }
      setEditor(null);
      toast.success(
        record
          ? "Changes saved"
          : kind === "story"
            ? "Story created. Add a volume below."
            : "Volume added",
      );
    });
  }
  function remove(volume) {
    const message = volume
      ? 'Delete volume "' + volume.title + '"?'
      : 'Delete "' +
        story.title +
        '" and all ' +
        story.volumes.length +
        " volumes?";
    if (!window.confirm(message + " This cannot be undone.")) return;
    perform(async () => {
      if (volume) {
        await request("volume?id=" + volume._id, "DELETE");
        updateVolumes(story.volumes.filter((v) => v !== volume));
      } else {
        await request(
          "story?storyId=" + encodeURIComponent(story.storyId),
          "DELETE",
        );
        const remaining = stories.filter((item) => item !== story);
        setStories(remaining);
        setSelected(remaining[0]?._id);
      }
      toast.success(volume ? "Volume deleted" : "Story deleted");
    });
  }
  return (
    <>
      {preview && (
        <PdfReader
          key={preview._id}
          selectedVolume={preview}
          volumes={story.volumes}
          onSelect={setPreview}
          onClose={() => setPreview(null)}
        />
      )}
      <fieldset inert={!!preview} disabled={busy}>
        <div className="flex items-center justify-between gap-3 mb-7">
          <h1>Manage manga</h1>
          <button
            onClick={() =>
              perform(async () => {
                await request("session", "DELETE");
                window.location.reload();
              })
            }
          >
            Sign out
          </button>
        </div>
        {error && (
          <p role="alert" className="border-2 p-3 mb-4 font-bold">
            {error}
          </p>
        )}
        {!stories ? (
          error ? (
            <button onClick={() => window.location.reload()}>Retry</button>
          ) : (
            <p role="status">Loading stories...</p>
          )
        ) : (
          <div className="grid gap-6 md:grid-cols-[16rem_1fr] items-start">
            <fieldset
              disabled={!!editor}
              className="grid gap-2 max-h-60 md:max-h-[65vh] overflow-auto"
            >
              <button onClick={() => changeEditor({ kind: "story" })}>
                + New story
              </button>
              {stories.map((item) => (
                <button
                  key={item._id}
                  aria-current={story === item}
                  className="text-left"
                  onClick={() => {
                    setSelected(item._id);
                    changeEditor();
                  }}
                >
                  {item.title}
                  <span className="block font-normal">
                    {item.storyId} &middot; {item.volumes.length} volumes
                  </span>
                </button>
              ))}
            </fieldset>
            <section className="border-4 p-4 sm:p-6 manga-shadow min-w-0">
              {editor ? (
                <Editor
                  progress={progress}
                  {...editor}
                  story={story}
                  busy={busy}
                  onSave={save}
                  onCancel={() => changeEditor()}
                />
              ) : !story ? (
                <p>Create your first story to start adding volumes.</p>
              ) : (
                <StoryPanel
                  story={story}
                  changeEditor={changeEditor}
                  remove={remove}
                  setPreview={setPreview}
                />
              )}
            </section>
          </div>
        )}
      </fieldset>
    </>
  );
}
