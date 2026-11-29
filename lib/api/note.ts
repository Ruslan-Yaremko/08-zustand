
import axios from "axios";
import type { Note, NoteTag } from "../../types/note";

const api = axios.create({
  baseURL: "https://your-api-url",
});

export interface CreateNoteData {
  title: string;
  content: string;
  tag: NoteTag;
}

export async function createNote(note: CreateNoteData) {
  const { data } = await api.post<Note>("/notes", note);
  return data;
}

export async function fetchNoteById(id: string) {
  const { data } = await api.get<Note>(`/notes/${id}`);
  return data;
}