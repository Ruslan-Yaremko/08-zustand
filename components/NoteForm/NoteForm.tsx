"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createNote } from "@/lib/api";
import { useNoteStore } from "@/lib/store/noteStore";
import type { NoteFormValues } from "@/types/note";
import styles from "./NoteForm.module.css";

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const draft = useNoteStore((state) => state.draft);
  const setDraft = useNoteStore((state) => state.setDraft);
  const clearDraft = useNoteStore((state) => state.clearDraft);

  const [errors, setErrors] = useState({
    title: "",
    content: "",
    tag: "",
  });

  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      clearDraft();

      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      router.push("/notes/filter/all");
    },
  });

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setDraft({ [name]: value });

    if (name === "title" || name === "content" || name === "tag") {
      setErrors((previous) => ({ ...previous, [name]: "" }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const values: NoteFormValues = {
      title: String(formData.get("title") ?? "").trim(),
      content: String(formData.get("content") ?? "").trim(),
      tag: String(formData.get("tag") ?? "Todo"),
    };

    const nextErrors = {
      title: "",
      content: "",
      tag: "",
    };

    if (!values.title) {
      nextErrors.title = "Title is required";
    } else if (values.title.length < 3) {
      nextErrors.title = "Title must be at least 3 characters";
    }

    if (values.content.length > 500) {
      nextErrors.content = "Content must be at most 500 characters";
    }

    const allowedTags = [
      "Todo",
      "Work",
      "Personal",
      "Meeting",
      "Shopping",
    ];

    if (!allowedTags.includes(values.tag)) {
      nextErrors.tag = "Invalid tag";
    }

    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    mutation.mutate(values);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>Create a note</h2>

      <input
        type="text"
        name="title"
        placeholder="Note title"
        value={draft.title}
        onChange={handleChange}
      />
      {errors.title && <p>{errors.title}</p>}

      <textarea
        name="content"
        placeholder="Note content"
        rows={4}
        value={draft.content}
        onChange={handleChange}
      />
      {errors.content && <p>{errors.content}</p>}

      <select
        name="tag"
        value={draft.tag}
        onChange={handleChange}
      >
        <option value="Todo">Todo</option>
        <option value="Work">Work</option>
        <option value="Personal">Personal</option>
        <option value="Meeting">Meeting</option>
        <option value="Shopping">Shopping</option>
      </select>
      {errors.tag && <p>{errors.tag}</p>}

      {mutation.isError && (
        <p>Could not create the note. Try again.</p>
      )}

      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Creating..." : "Create note"}
      </button>

      <button type="button" onClick={() => router.back()}>
        Cancel
      </button>
    </form>
  );
}