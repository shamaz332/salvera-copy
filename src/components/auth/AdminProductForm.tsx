"use client";

import { useActionState, useEffect, useState } from "react";
import { createProductAction, updateProductAction } from "@/app/actions/admin";
import type { AdminProduct } from "@/lib/products-admin";
import { PRODUCT_CATEGORIES, PRODUCT_CATEGORY_LABELS } from "@/lib/product-categories";
import { AuthField } from "./AuthField";
import { AuthAlert } from "./AuthAlert";
import { AuthSubmitButton } from "./AuthSubmitButton";

const inputClassName =
  "mt-2 w-full border border-hairline bg-transparent px-4 py-2.5 text-sm text-foreground transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/40";
const labelClassName = "text-xs tracking-wide-xl uppercase text-foreground/80";

const HEX_PATTERN = /^#[0-9a-fA-F]{3,6}$/;

function SwatchField({
  id,
  name,
  label,
  placeholder,
  defaultValue,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const pickerValue = HEX_PATTERN.test(value) ? value : placeholder;

  return (
    <div>
      <label className={labelClassName} htmlFor={id}>
        {label}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={pickerValue}
          onChange={(e) => setValue(e.target.value)}
          className="h-10.5 w-11 shrink-0 cursor-pointer border border-hairline bg-transparent p-1"
        />
        <input
          id={id}
          name={name}
          placeholder={placeholder}
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={inputClassName.replace("mt-2 ", "")}
        />
      </div>
    </div>
  );
}

function ImageField({ currentImageUrl }: { currentImageUrl?: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [urlValue, setUrlValue] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const shownImage = preview ?? (urlValue.trim() || currentImageUrl);

  return (
    <div className="md:col-span-2">
      <label className={labelClassName} htmlFor="image">
        {currentImageUrl ? "Replace Main Image (optional)" : "Main Image (optional)"}
      </label>
      <div className="mt-2 flex items-center gap-4">
        {shownImage && (
          // eslint-disable-next-line @next/next/no-img-element -- object URL preview / raw upload, not a layout image
          <img src={shownImage} alt="" className="h-16 w-16 shrink-0 border border-hairline object-cover" />
        )}
        <div className="flex flex-1 items-center gap-3 border border-hairline py-1.5 pl-1.5 pr-4">
          <label
            htmlFor="image"
            className="cursor-pointer whitespace-nowrap border border-gold bg-gold px-4 py-2 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
          >
            Choose File
          </label>
          <span className="truncate text-sm text-muted">
            {fileName ?? (currentImageUrl ? "Keeping current image" : "No file chosen")}
          </span>
        </div>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            setFileName(file?.name ?? null);
            setPreview((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return file ? URL.createObjectURL(file) : null;
            });
          }}
          className="sr-only"
        />
      </div>
      <p className="mt-2 text-xs text-muted">JPG or PNG, up to 6MB.</p>

      <div className="mt-3">
        <label className="text-[11px] tracking-wide-xl uppercase text-muted" htmlFor="imageUrl">
          Or paste an image URL (Hostinger file manager)
        </label>
        <input
          id="imageUrl"
          name="imageUrl"
          type="url"
          placeholder="https://yourdomain.com/uploads/photo.jpg"
          value={urlValue}
          onChange={(e) => setUrlValue(e.target.value)}
          className={inputClassName}
        />
        {currentImageUrl && !currentImageUrl.startsWith("/api/") && (
          <label className="mt-2 flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" name="clearImageUrl" value="1" className="h-4 w-4" />
            Clear the current URL
          </label>
        )}
        <p className="mt-1 text-xs text-muted">
          Upload the file to Hostinger, copy its public URL, and paste it here. Overrides any
          uploaded photo.
        </p>
      </div>
    </div>
  );
}

function GalleryField({ currentImages }: { currentImages: AdminProduct["gallery"] }) {
  const [previews, setPreviews] = useState<
    { name: string; url: string; kind: "image" | "video" }[]
  >([]);
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  useEffect(() => {
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [previews]);

  const toggleRemoved = (id: string) =>
    setRemoved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="md:col-span-2">
      <label className={labelClassName} htmlFor="galleryImages">
        Gallery Images (optional)
      </label>

      {currentImages.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-3">
          {currentImages.map((shot) => {
            const isRemoved = removed.has(shot.id);
            const borderClass = isRemoved ? "border-red-400 opacity-30" : "border-hairline";
            return (
              <label key={shot.id} className="relative block cursor-pointer">
                <input
                  type="checkbox"
                  name="removeGalleryImage"
                  value={shot.id}
                  checked={isRemoved}
                  onChange={() => toggleRemoved(shot.id)}
                  className="sr-only"
                />
                {shot.kind === "video" ? (
                  <video
                    src={shot.url}
                    muted
                    playsInline
                    preload="metadata"
                    className={`h-16 w-16 border bg-black object-cover transition-opacity ${borderClass}`}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- raw upload thumbnail, not a layout image
                  <img
                    src={shot.url}
                    alt=""
                    className={`h-16 w-16 border object-cover transition-opacity ${borderClass}`}
                  />
                )}
                <span
                  className={`absolute inset-x-0 bottom-0 bg-background/80 py-0.5 text-center text-[9px] tracking-wide-xl uppercase ${
                    isRemoved ? "text-red-300" : "text-foreground/80"
                  }`}
                >
                  {isRemoved ? "Undo" : "Remove"}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {previews.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-3">
          {previews.map((preview) =>
            preview.kind === "video" ? (
              <video
                key={preview.url}
                src={preview.url}
                title={preview.name}
                muted
                playsInline
                preload="metadata"
                className="h-16 w-16 border border-gold/60 bg-black object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- object URL preview, not a layout image
              <img
                key={preview.url}
                src={preview.url}
                alt=""
                title={preview.name}
                className="h-16 w-16 border border-gold/60 object-cover"
              />
            )
          )}
        </div>
      )}

      <div className="mt-2 flex items-center gap-3 border border-hairline py-1.5 pl-1.5 pr-4">
        <label
          htmlFor="galleryImages"
          className="cursor-pointer whitespace-nowrap border border-gold bg-gold px-4 py-2 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
        >
          Choose Files
        </label>
        <span className="truncate text-sm text-muted">
          {previews.length > 0
            ? `${previews.length} new file${previews.length === 1 ? "" : "s"} selected`
            : "No files chosen"}
        </span>
      </div>
      <input
        id="galleryImages"
        name="galleryImages"
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setPreviews(
            files.map((file) => ({
              name: file.name,
              url: URL.createObjectURL(file),
              kind: file.type.startsWith("video/") ? "video" : "image",
            }))
          );
        }}
        className="sr-only"
      />
      <p className="mt-2 text-xs text-muted">
        Extra shots and videos shown after the main image. Select several at once — up to 8 per
        save, 6MB per image and 25MB per video.
        {currentImages.length > 0 && " New files are added after the current ones."}
      </p>

      <div className="mt-4">
        <label
          className="text-[11px] tracking-wide-xl uppercase text-muted"
          htmlFor="galleryUrls"
        >
          Or paste gallery URLs (one per line)
        </label>
        <textarea
          id="galleryUrls"
          name="galleryUrls"
          rows={3}
          placeholder={"https://yourdomain.com/uploads/shot-1.jpg\nhttps://yourdomain.com/uploads/clip.mp4"}
          className={inputClassName}
        />
        <p className="mt-1 text-xs text-muted">
          Use this for files hosted on Hostinger (no size limit). Links ending in .mp4, .webm,
          .mov, .m4v or .ogv are treated as videos.
        </p>
      </div>
    </div>
  );
}

export function AdminProductForm({ product }: { product?: AdminProduct }) {
  const isEdit = Boolean(product);
  const [state, formAction, pending] = useActionState(
    isEdit ? updateProductAction : createProductAction,
    { error: null }
  );

  return (
    <form action={formAction} className="mt-8 grid gap-5 text-left md:grid-cols-2">
      {product && <input type="hidden" name="productId" value={product.id} />}

      <AuthField id="slug" name="slug" label="Slug" required defaultValue={product?.slug} />
      <AuthField id="sku" name="sku" label="SKU" required defaultValue={product?.sku} />
      <AuthField id="name" name="name" label="Name" required defaultValue={product?.name} />
      <AuthField
        id="price"
        name="price"
        label="Price"
        type="number"
        step="0.01"
        min="0"
        required
        defaultValue={product?.price}
      />
      <div className="md:col-span-2">
        <label className={labelClassName} htmlFor="category">
          Category
        </label>
        <select
          id="category"
          name="category"
          required
          defaultValue={product?.category ?? ""}
          className={inputClassName}
        >
          <option value="" disabled>
            Select a category…
          </option>
          {PRODUCT_CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {PRODUCT_CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2">
        <label className={labelClassName} htmlFor="sizes">
          Sizes
        </label>
        <input
          id="sizes"
          name="sizes"
          placeholder="Small, Medium, Large"
          required
          defaultValue={product?.sizes.join(", ")}
          className={inputClassName}
        />
      </div>
      <div className="md:col-span-2">
        <label className={labelClassName} htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          defaultValue={product?.description}
          className={inputClassName}
        />
      </div>
      <SwatchField
        id="swatchStart"
        name="swatchStart"
        label="Swatch Start"
        placeholder="#1b2350"
        defaultValue={product?.swatchStart}
      />
      <SwatchField
        id="swatchEnd"
        name="swatchEnd"
        label="Swatch End"
        placeholder="#c96a3a"
        defaultValue={product?.swatchEnd}
      />
      <ImageField currentImageUrl={product?.imageUrl} />
      <GalleryField currentImages={product?.gallery ?? []} />

      {state.error && <div className="md:col-span-2"><AuthAlert tone="error">{state.error}</AuthAlert></div>}

      <div className="md:col-span-2">
        <AuthSubmitButton
          pending={pending}
          pendingLabel={isEdit ? "Saving Changes…" : "Creating Product…"}
        >
          {isEdit ? "Save Changes" : "Create Product"}
        </AuthSubmitButton>
      </div>
    </form>
  );
}
