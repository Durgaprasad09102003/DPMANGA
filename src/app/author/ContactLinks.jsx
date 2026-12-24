"use client";

import toast from "react-hot-toast";

const contacts = {
  Instagram: "",
  YouTube: "",
  Email: "",
};

const style =
  "cursor-pointer border-2 border-black px-6 py-3 uppercase tracking-widest hover:bg-black hover:text-white transition";

export default function ContactLinks() {
  return (
    <div className="flex flex-wrap justify-center gap-6 text-sm font-bold">
      {Object.entries(contacts).map(([label, value]) => {
        const link = value.trim();
        if (!link) {
          return (
            <button
              key={label}
              type="button"
              className={style}
              onClick={() =>
                toast("Not yet connected", { id: "author-contact" })
              }
            >
              {label}
            </button>
          );
        }
        const href =
          label === "Email" && !link.startsWith("mailto:")
            ? "mailto:" + link
            : link;
        return (
          <a key={label} href={href} className={style}>
            {label}
          </a>
        );
      })}
    </div>
  );
}
