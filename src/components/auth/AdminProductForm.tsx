"use client";

import { useActionState, useEffect, useState } from "react";
import { createProductAction, updateProductAction } from "@/app/actions/admin";
import type { AdminProduct } from "@/lib/contentful-admin";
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

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const shownImage = preview ?? currentImageUrl;

  return (
    <div className="md:col-span-2">
      <label className={labelClassName} htmlFor="image">
        {currentImageUrl ? "Replace Image (optional)" : "Product Image (optional)"}
      </label>
      <div className="mt-2 flex items-center gap-4">
        {shownImage && (
          // eslint-disable-next-line @next/next/no-img-element -- object URL preview / remote Contentful asset, not a layout image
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
    </div>
  );
}

function GalleryField({ currentUrls }: { currentUrls: string[] }) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const shown = previews.length > 0 ? previews : currentUrls;

  return (
    <div className="md:col-span-2">
      <label className={labelClassName} htmlFor="gallery">
        Gallery Images (optional)
      </label>
      <p className="mt-1.5 text-xs text-muted">
        Extra views shown as thumbnails under the main photo. Choosing files replaces the
        whole gallery; leave empty to keep the current one.
      </p>
      <div className="mt-2 flex items-center gap-4">
        {shown.length > 0 && (
          <div className="flex shrink-0 gap-2">
            {shown.slice(0, 4).map((src) => (
              // eslint-disable-next-line @next/next/no-img-element -- object URL preview / remote Contentful asset
              <img key={src} src={src} alt="" className="h-16 w-12 border border-hairline object-cover" />
            ))}
            {shown.length > 4 && (
              <span className="self-center text-xs text-muted">+{shown.length - 4}</span>
            )}
          </div>
        )}
        <div className="flex flex-1 items-center gap-3 border border-hairline py-1.5 pl-1.5 pr-4">
          <label
            htmlFor="gallery"
            className="cursor-pointer whitespace-nowrap border border-gold bg-gold px-4 py-2 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
          >
            Choose Files
          </label>
          <span className="truncate text-sm text-muted">
            {count > 0
              ? `${count} file${count === 1 ? "" : "s"} selected`
              : currentUrls.length > 0
                ? `Keeping ${currentUrls.length} current image${currentUrls.length === 1 ? "" : "s"}`
                : "No files chosen"}
          </span>
        </div>
      </div>
      <input
        id="gallery"
        name="gallery"
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setCount(files.length);
          setPreviews((prev) => {
            prev.forEach((url) => URL.revokeObjectURL(url));
            return files.map((f) => URL.createObjectURL(f));
          });
        }}
        className="sr-only"
      />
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
      {product && <input type="hidden" name="entryId" value={product.entryId} />}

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
      <GalleryField currentUrls={product?.galleryUrls ?? []} />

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
