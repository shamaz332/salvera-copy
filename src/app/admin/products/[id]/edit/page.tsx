import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/auth/AdminProductForm";
import { AdminProductDelete } from "@/components/auth/AdminProductDelete";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { Reveal } from "@/components/motion/Reveal";
import { requireUser } from "@/lib/auth";
import { getAdminProduct } from "@/lib/products-admin";

export const metadata: Metadata = {
  title: "Edit Product — SALVÉRA",
  description: "Update an existing product entry.",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // requireUser sends a signed-in non-admin to /account and a signed-out visitor to /login.
  await requireUser("admin");

  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) notFound();

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <AuthHeading
            title="EDIT PRODUCT"
            subtitle={
              <>
                Changes publish straight to the live collection.
                <br />
                <Link
                  href="/admin"
                  className="mt-2 inline-block text-xs tracking-wide-xl uppercase text-gold underline underline-offset-4"
                >
                  Back to dashboard
                </Link>
              </>
            }
          />

          <div className="mt-8">
            <AuthCard>
              <AdminProductForm product={product} />
            </AuthCard>
          </div>

          <AdminProductDelete productId={product.id} name={product.name} />
        </Reveal>
      </div>
    </div>
  );
}
