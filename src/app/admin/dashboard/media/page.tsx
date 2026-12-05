
"use client";


import NextImage from "next/image";import { useEffect, useMemo, useRef, useState } from "react";

type MediaFile = {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: string;
  title: string;
  altText: string;
  caption: string;
  description: string;
};

export default function MediaPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef<MediaFile[]>([]);

  const [media, setMedia] = useState<MediaFile[]>([]);
  const [search, setSearch] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  useEffect(() => {
    return () => {
      mediaRef.current.forEach((file) => {
        URL.revokeObjectURL(file.url);
      });
    };
  }, []);

  const filteredMedia = useMemo(() => {
    return media.filter((file) =>
      `${file.name} ${file.title} ${file.caption}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [media, search]);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);
    const newFiles: MediaFile[] = [];

    for (const file of selectedFiles) {
      if (!file.type.startsWith("image/")) {
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is larger than 5 MB.`);
        continue;
      }

      newFiles.push({
        id: crypto.randomUUID(),
        name: file.name,
        url: URL.createObjectURL(file),
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toLocaleDateString(),
        title: file.name.replace(/\.[^/.]+$/, ""),
        altText: "",
        caption: "",
        description: "",
      });
    }

    setMedia((previous) => [...newFiles, ...previous]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateMedia = (
    id: string,
    field: "title" | "altText" | "caption" | "description",
    value: string
  ) => {
    setMedia((previous) =>
      previous.map((file) =>
        file.id === id ? { ...file, [field]: value } : file
      )
    );
  };

  const deleteMedia = (id: string) => {
    const file = media.find((item) => item.id === id);

    if (file) {
      URL.revokeObjectURL(file.url);
    }

    setMedia((previous) => previous.filter((item) => item.id !== id));

    if (selectedMedia === id) {
      setSelectedMedia(null);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      alert("Image URL copied.");
    } catch {
      alert("Unable to copy image URL.");
    }
  };

  const formatSize = (bytes: number) =>
    `${(bytes / 1024).toFixed(1)} KB`;

  const selectedFile = media.find(
    (file) => file.id === selectedMedia
  );

  return (
    <main className="min-h-screen bg-[#F6F7F3] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-[#829087]">
              Content Management / Media
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#263D32] md:text-4xl">
              Media Library
            </h1>

            <p className="mt-2 text-sm text-[#829087]">
              Manage your images, captions and visual content.
            </p>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl bg-[#55745E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#405D49]"
          >
            + Upload Media
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4E9E2] bg-white p-5">
            <p className="text-sm text-[#829087]">Total Files</p>
            <h2 className="mt-3 text-3xl font-bold text-[#263D32]">
              {media.length}
            </h2>
            <p className="mt-1 text-xs text-[#829087]">
              Images in current session
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E9E2] bg-white p-5">
            <p className="text-sm text-[#829087]">Total Storage</p>
            <h2 className="mt-3 text-3xl font-bold text-[#263D32]">
              {(
                media.reduce((total, file) => total + file.size, 0) /
                (1024 * 1024)
              ).toFixed(2)}{" "}
              <span className="text-base">MB</span>
            </h2>
            <p className="mt-1 text-xs text-[#829087]">
              Current session file size
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E9E2] bg-white p-5">
            <p className="text-sm text-[#829087]">Images With Captions</p>
            <h2 className="mt-3 text-3xl font-bold text-[#263D32]">
              {media.filter((file) => file.caption.trim()).length}
            </h2>
            <p className="mt-1 text-xs text-[#829087]">
              Captioned images
            </p>
          </div>
        </div>

        {/* Upload Area */}
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleUpload(event.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="mb-8 cursor-pointer rounded-2xl border-2 border-dashed border-[#C9D6C8] bg-[#EDF2EA] px-5 py-10 text-center transition hover:border-[#55745E] hover:bg-[#E7EEE5]"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl text-[#55745E] shadow-sm">
            +
          </div>

          <h3 className="mt-4 text-lg font-semibold text-[#263D32]">
            Upload featured image
          </h3>

          <p className="mt-2 text-sm text-[#829087]">
            Drag and drop images here or click to browse.
          </p>

          <p className="mt-4 text-xs text-[#829087]">
            PNG, JPG, JPEG, WEBP · Maximum 5 MB per image
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(event) => handleUpload(event.target.files)}
        />

        {/* Media Toolbar */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#263D32]">
              Your Media
            </h2>
            <p className="mt-1 text-sm text-[#829087]">
              {filteredMedia.length} images available
            </p>
          </div>

          <input
            type="search"
            placeholder="Search images..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-xl border border-[#E0E7DF] bg-white px-4 py-3 text-sm text-[#263D32] outline-none placeholder:text-[#A0AAA1] focus:border-[#55745E] sm:max-w-xs"
          />
        </div>

        {/* Media Grid */}
        {filteredMedia.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMedia.map((file) => (
              <div
                key={file.id}
                className={`overflow-hidden rounded-2xl border bg-white transition hover:shadow-md ${
                  selectedMedia === file.id
                    ? "border-[#55745E] ring-2 ring-[#55745E]/20"
                    : "border-[#E4E9E2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMedia(file.id)}
                  className="block w-full text-left"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EDF2EA]">
                    <NextImage
                      src={file.url} width={1200} height={900} unoptimized
                      alt={file.altText || file.title || file.name}
                      className="h-full w-full object-cover"
                    />

                    {selectedMedia === file.id && (
                      <span className="absolute right-3 top-3 rounded-full bg-[#55745E] px-3 py-1 text-xs font-semibold text-white">
                        Selected
                      </span>
                    )}
                  </div>
                </button>

                <div className="p-4">
                  <h3 className="truncate text-sm font-semibold text-[#263D32]">
                    {file.title || file.name}
                  </h3>

                  {file.caption && (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#829087]">
                      {file.caption}
                    </p>
                  )}

                  <div className="mt-3 flex justify-between text-xs text-[#829087]">
                    <span>{formatSize(file.size)}</span>
                    <span>{file.uploadedAt}</span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => copyUrl(file.url)}
                      className="flex-1 rounded-lg border border-[#DDE6DC] py-2 text-xs font-semibold text-[#55745E] hover:bg-[#EDF2EA]"
                    >
                      Copy URL
                    </button>

                    <button
                      onClick={() => deleteMedia(file.id)}
                      className="rounded-lg border border-[#EAD9D5] px-3 py-2 text-xs font-semibold text-[#A65D50] hover:bg-[#FBF0ED]"
                    >
                      Delete
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedMedia(file.id)}
                    className="mt-2 w-full rounded-lg bg-[#EDF2EA] py-2 text-xs font-semibold text-[#405D49] hover:bg-[#E1EADF]"
                  >
                    Edit Image Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E4E9E2] bg-white px-5 py-16 text-center">
            <h3 className="text-lg font-semibold text-[#263D32]">
              {search ? "No images found" : "Your media library is empty"}
            </h3>
            <p className="mt-2 text-sm text-[#829087]">
              {search
                ? "Try another search."
                : "Upload your first image to get started."}
            </p>
          </div>
        )}

        {/* Image Details Editor */}
        {selectedFile && (
          <section className="mt-8 rounded-2xl border border-[#E4E9E2] bg-white p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-[#829087]">
                  Media Management
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#263D32]">
                  Edit Image Details
                </h2>
              </div>

              <button
                onClick={() => setSelectedMedia(null)}
                className="rounded-lg border border-[#E4E9E2] px-4 py-2 text-sm text-[#829087] hover:bg-[#F6F7F3]"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[260px_1fr]">
              {/* Preview */}
              <div>
                <NextImage
                  src={selectedFile.url} width={800} height={800} unoptimized
                  alt={selectedFile.altText || selectedFile.name}
                  className="aspect-square w-full rounded-xl bg-[#EDF2EA] object-cover"
                />

                <p className="mt-3 break-all text-sm font-semibold text-[#263D32]">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-[#829087]">
                  {formatSize(selectedFile.size)} · {selectedFile.type}
                </p>
              </div>

              {/* Editable Fields */}
              <div className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263D32]">
                    Image Title
                  </label>
                  <input
                    value={selectedFile.title}
                    onChange={(event) =>
                      updateMedia(selectedFile.id, "title", event.target.value)
                    }
                    placeholder="Enter image title"
                    className="w-full rounded-xl border border-[#DDE6DC] px-4 py-3 text-sm text-[#263D32] outline-none focus:border-[#55745E]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263D32]">
                    Alt Text
                  </label>
                  <input
                    value={selectedFile.altText}
                    onChange={(event) =>
                      updateMedia(selectedFile.id, "altText", event.target.value)
                    }
                    placeholder="Describe the image for accessibility"
                    className="w-full rounded-xl border border-[#DDE6DC] px-4 py-3 text-sm text-[#263D32] outline-none focus:border-[#55745E]"
                  />
                  <p className="mt-1 text-xs text-[#829087]">
                    Helps screen readers understand your image.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263D32]">
                    Image Caption
                  </label>
                  <textarea
                    rows={3}
                    value={selectedFile.caption}
                    onChange={(event) =>
                      updateMedia(selectedFile.id, "caption", event.target.value)
                    }
                    placeholder="Write the caption that appears below the image..."
                    className="w-full resize-y rounded-xl border border-[#DDE6DC] px-4 py-3 text-sm text-[#263D32] outline-none focus:border-[#55745E]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263D32]">
                    Image Description
                  </label>
                  <textarea
                    rows={5}
                    value={selectedFile.description}
                    onChange={(event) =>
                      updateMedia(selectedFile.id, "description", event.target.value)
                    }
                    placeholder="Write additional information about this image..."
                    className="w-full resize-y rounded-xl border border-[#DDE6DC] px-4 py-3 text-sm text-[#263D32] outline-none focus:border-[#55745E]"
                  />
                </div>

                {/* Caption Preview */}
                <div className="rounded-xl bg-[#F6F7F3] p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#829087]">
                    Caption Preview
                  </p>

                  {selectedFile.caption ? (
                    <p className="text-sm leading-6 text-[#263D32]">
                      {selectedFile.caption}
                    </p>
                  ) : (
                    <p className="text-sm italic text-[#A0AAA1]">
                      Your image caption will appear here.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => copyUrl(selectedFile.url)}
                    className="rounded-xl border border-[#DDE6DC] px-5 py-3 text-sm font-semibold text-[#55745E] hover:bg-[#EDF2EA]"
                  >
                    Copy Image URL
                  </button>

                  <button
                    onClick={() => setSelectedMedia(null)}
                    className="rounded-xl bg-[#55745E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#405D49]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="mt-10 border-t border-[#E1E7DF] pt-5 text-center">
          <p className="text-xs text-[#829087]">
            OWN YOUR MIND Media Library
          </p>
        </div>

      </div>
    </main>
  );
}


