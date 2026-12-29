"use client";

import React, { use, useEffect, useState } from "react";
import BlogForm from "@/legacy/admin/BlogForm";
import { useRouter } from "next/navigation";
import { db } from "@/legacy/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import Button from "@/legacy/components/Button";
import { toast } from "react-hot-toast";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default function EditBlogPage({ params }: Props) {
  const router = useRouter();

  // ✅ Next.js 15
  const { slug } = use(params);

  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      try {
        const q = query(
          collection(db, "blogs"),
          where("slug", "==", slug)
        );

        const snap = await getDocs(q);

        if (snap.empty) {
          toast.error("Blog not found");
          router.push("/admin/blogs");
          return;
        }

        const data = snap.docs[0].data();

        setBlog({
          id: snap.docs[0].id,
          slug: data.slug,
          title: data.title,
          description: data.description ?? "",
          imageUrl: data.imageUrl ?? "",
          category: data.category ?? "",
          scheduledAt: data.scheduledAt
            ? new Date(data.scheduledAt.seconds * 1000)
            : null,
        });
      } catch (err) {
        console.error(err);
        toast.error("Failed to load blog");
      } finally {
        setLoading(false);
      }
    }

    fetchItem();
  }, [slug, router]);

  if (loading || !blog) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-semibold">Edit Blog</h3>

        <Button
          onClick={() => router.back()}
          className="text-black"
          text="Back"
        />
      </div>

      <BlogForm
        initial={{
          id: blog.id,
          slug: blog.slug,
          title: blog.title,
          description: blog.description,
          imageUrl: blog.imageUrl,
          category: blog.category,
          scheduledAt: blog.scheduledAt,
        }}
        onSuccess={() => {
          toast.success("Blog updated successfully");
          router.push("/admin/blogs");
        }}
      />
    </div>
  );
}