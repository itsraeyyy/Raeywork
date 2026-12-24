"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bold,
  Check,
  CircleAlert,
  Code,
  Columns2,
  ExternalLink,
  Eye,
  EyeOff,
  FilePenLine,
  Globe,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  KeyRound,
  Link2,
  List,
  ListOrdered,
  LoaderCircle,
  Lock,
  Minus,
  PenLine,
  Quote,
  Save,
  Settings2,
  ShieldCheck,
  SquareCode,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_UPLOAD_LABEL,
} from "@/lib/media";
import { cn } from "@/lib/utils";
import {
  formatArticleDate,
  formatRelativeTime,
  type PostVisibility,
  type StudioPost,
} from "@/lib/cms";
import {
  countWords,
  estimateReadingTime,
  parseTagsInput,
  slugify,
} from "@/lib/markdown-utils";
import {
  applyMarkdownAction,
  insertMarkdownImage,
  type MarkdownAction,
} from "@/lib/editor-format";

const MIN_PASSWORD = 8;
const AUTOSAVE_DELAY = 1100;

type EditorMode = "write" | "preview" | "split";
type EditorToast = { message: string; tone?: "success" | "error" };
type SelectionSnapshot = { start: number; end: number; text: string };

function altTextFromFilename(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return base || "Image";
}

async function uploadImageFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/studio/media", {
    method: "POST",
    body: formData,
  });
  if (response.status === 401) {
    window.location.assign("/studio/login");
    throw new Error("Your studio session expired. Sign in and try again.");
  }
  const data = (await response.json().catch(() => null)) as
    | { media?: { url?: string }; error?: string }
    | null;
  if (!response.ok || !data?.media?.url) {
    throw new Error(data?.error || "Couldn't attach that image. Please try again.");
  }
  return data.media.url;
}

function partitionImageFiles(files: File[]): { images: File[]; rejected: boolean } {
  const images = files.filter((file) => !file.type || file.type.startsWith("image/"));
  return { images, rejected: images.length !== files.length };
}

interface EditorFields {
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  tagsInput: string;
  date: string;
  coverImage: string;
  visibility: PostVisibility;
}

function isPristineNewPost(post: StudioPost): boolean {
  return (
    post.title === "Untitled" &&
    post.description === "" &&
    post.content === "" &&
    post.tags.length === 0 &&
    post.coverImage === "" &&
    post.visibility === "draft"
  );
}

function fieldsFromPost(post: StudioPost, blankUntitled = false): EditorFields {
  return {
    title: blankUntitled ? "" : post.title,
    slug: post.slug,
    description: post.description,
    content: post.content,
    category: post.category,
    tagsInput: post.tags.join(", "),
    date: post.date,
    coverImage: post.coverImage,
    visibility: post.visibility,
  };
}

function fieldsEqual(a: EditorFields, b: EditorFields): boolean {
  return (
    a.title === b.title &&
    a.slug === b.slug &&
    a.description === b.description &&
    a.content === b.content &&
    a.category === b.category &&
    a.tagsInput === b.tagsInput &&
    a.date === b.date &&
    a.coverImage === b.coverImage &&
    a.visibility === b.visibility
  );
}

/**
 * Applies server-canonical values (trimmed title, unique slug, normalized
 * tags) only to fields the writer hasn't edited while the request was in
 * flight. Newer local edits are preserved and picked up by the next autosave.
 */
function syncFieldsFromServer(
  current: EditorFields,
  sent: EditorFields,
  saved: StudioPost,
): EditorFields {
  const next = { ...current };
  if (current.title === sent.title && current.title !== saved.title) next.title = saved.title;
  if (current.slug === sent.slug && current.slug !== saved.slug) next.slug = saved.slug;
  if (current.description === sent.description && current.description !== saved.description) {
    next.description = saved.description;
  }
  if (current.category === sent.category && current.category !== saved.category) {
    next.category = saved.category;
  }
  const canonicalTags = saved.tags.join(", ");
  if (current.tagsInput === sent.tagsInput && current.tagsInput !== canonicalTags) {
    next.tagsInput = canonicalTags;
  }
  if (current.date === sent.date && current.date !== saved.date) next.date = saved.date;
  if (current.coverImage === sent.coverImage && current.coverImage !== saved.coverImage) {
    next.coverImage = saved.coverImage;
  }
  return next;
}

function buildPayload(form: EditorFields, password: string): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: form.title,
    slug: form.slug,
    description: form.description,
    content: form.content,
    category: form.category,
    tags: parseTagsInput(form.tagsInput),
    date: form.date,
    coverImage: form.coverImage.trim(),
    visibility: form.visibility,
  };
  if (password.length >= MIN_PASSWORD) payload.password = password;
  return payload;
}

function resizeTextarea(element: HTMLTextAreaElement | null, minHeight = 0) {
  if (!element) return;
  element.style.height = "auto";
  element.style.height = `${Math.max(element.scrollHeight, minHeight)}px`;
}

const INPUT_CLASS =
  "h-9 w-full rounded-md border border-border bg-surface-elevated px-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-accent focus:ring-2 focus:ring-accent/15 aria-invalid:border-red-500/60";
const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-foreground";
const HINT_CLASS = "mt-1.5 text-[11px] leading-relaxed text-muted-foreground";

const TOOLBAR_GROUPS: Array<
  Array<{
    action: MarkdownAction;
    label: string;
    shortcut?: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }>
> = [
  [
    { action: "bold", label: "Bold", shortcut: "Ctrl+B", icon: Bold },
    { action: "italic", label: "Italic", shortcut: "Ctrl+I", icon: Italic },
    { action: "inlineCode", label: "Inline code", icon: Code },
  ],
  [
    { action: "heading2", label: "Heading 2", icon: Heading2 },
    { action: "heading3", label: "Heading 3", icon: Heading3 },
    { action: "quote", label: "Quote", icon: Quote },
  ],
  [
    { action: "bulletList", label: "Bulleted list", icon: List },
    { action: "orderedList", label: "Numbered list", icon: ListOrdered },
    { action: "codeBlock", label: "Code block", icon: SquareCode },
  ],
  [
    { action: "link", label: "Link", shortcut: "Ctrl+K", icon: Link2 },
    { action: "image", label: "Attach image", icon: ImagePlus },
    { action: "hr", label: "Divider", icon: Minus },
  ],
];

const VISIBILITY_OPTIONS: Array<{
  value: PostVisibility;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  {
    value: "draft",
    label: "Draft",
    description: "Only visible to you here in Studio.",
    icon: FilePenLine,
  },
  {
    value: "public",
    label: "Public",
    description: "Listed on /writing for anyone to read.",
    icon: Globe,
  },
  {
    value: "private",
    label: "Private",
    description: "Hidden from lists. Readers need the password.",
    icon: Lock,
  },
];

function ToolbarButton({
  label,
  shortcut,
  icon: Icon,
  onClick,
  busy = false,
  disabled = false,
}: {
  label: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  onClick: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  const unavailable = busy || disabled;
  return (
    <button
      type="button"
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={shortcut ? `${label} (${shortcut})` : label}
      aria-busy={busy || undefined}
      disabled={unavailable}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring active:scale-[0.96]",
        unavailable && "cursor-not-allowed opacity-45 hover:bg-transparent hover:text-muted-foreground active:scale-100",
      )}
    >
      {busy ? (
        <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Icon className="size-4" strokeWidth={1.75} />
      )}
    </button>
  );
}

function SaveStatus({
  saving,
  hasError,
  blockedByPassword,
  needsNewPassword,
  passwordInvalid,
  dirty,
  fieldsDirty,
}: {
  saving: boolean;
  hasError: boolean;
  blockedByPassword: boolean;
  needsNewPassword: boolean;
  passwordInvalid: boolean;
  dirty: boolean;
  fieldsDirty: boolean;
}) {
  if (saving) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
        <LoaderCircle className="size-3 animate-spin" strokeWidth={2} aria-hidden="true" />
        Saving…
      </span>
    );
  }
  if (hasError) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-red-600 dark:text-red-400">
        <CircleAlert className="size-3" strokeWidth={2} aria-hidden="true" />
        Couldn&apos;t save
      </span>
    );
  }
  if (blockedByPassword || (passwordInvalid && !fieldsDirty)) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-amber-700 dark:text-amber-400">
        <KeyRound className="size-3" strokeWidth={2} aria-hidden="true" />
        {needsNewPassword && !passwordInvalid ? "Password needed" : "Password too short"}
      </span>
    );
  }
  if (dirty) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
        <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
        Unsaved changes
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
      <Check className="size-3 text-accent" strokeWidth={2.2} aria-hidden="true" />
      Saved
    </span>
  );
}

export function PostEditor({ initialPost }: { initialPost: StudioPost }) {
  const router = useRouter();
  const [pristine] = React.useState(() => isPristineNewPost(initialPost));

  const [post, setPost] = React.useState<StudioPost>(initialPost);
  const [form, setForm] = React.useState<EditorFields>(() => fieldsFromPost(initialPost, pristine));
  const [base, setBase] = React.useState<EditorFields>(() => fieldsFromPost(initialPost, pristine));
  const [password, setPassword] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(!pristine);

  const [mode, setMode] = React.useState<EditorMode>("write");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [failedSignature, setFailedSignature] = React.useState<string | null>(null);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [toast, setToast] = React.useState<EditorToast | null>(null);
  const [uploadingContentImages, setUploadingContentImages] = React.useState(false);
  const [uploadingCoverImage, setUploadingCoverImage] = React.useState(false);
  const [dragActive, setDragActive] = React.useState(false);

  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const savingRef = React.useRef(false);
  const titleRef = React.useRef<HTMLTextAreaElement>(null);
  const descriptionRef = React.useRef<HTMLTextAreaElement>(null);
  const contentRef = React.useRef<HTMLTextAreaElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const contentFileInputRef = React.useRef<HTMLInputElement>(null);
  const coverFileInputRef = React.useRef<HTMLInputElement>(null);
  const pendingContentSelectionRef = React.useRef<SelectionSnapshot | null>(null);

  const words = React.useMemo(() => countWords(form.content), [form.content]);
  const readingMinutes = React.useMemo(() => estimateReadingTime(form.content), [form.content]);
  const fieldsDirty = !fieldsEqual(form, base);
  const needsNewPassword =
    form.visibility === "private" && !(post.visibility === "private" && post.hasPassword);
  const passwordInvalid = password.length > 0 && password.length < MIN_PASSWORD;
  const blockedByPassword = needsNewPassword && password.length < MIN_PASSWORD && !saving;
  const passwordWillBeSaved = password.length >= MIN_PASSWORD;
  const dirty = fieldsDirty || password.length > 0;
  const canAutosave = (fieldsDirty || passwordWillBeSaved) && !blockedByPassword;
  const signature = `${JSON.stringify(form)}::${password}`;
  const hasError = Boolean(error);

  const performSave = React.useCallback(async (): Promise<boolean> => {
    if (savingRef.current) return false;
    const sentForm = form;
    const sentPassword = password;
    const signatureAtSend = `${JSON.stringify(sentForm)}::${sentPassword}`;
    const stillNeedsPassword =
      sentForm.visibility === "private" && !(post.visibility === "private" && post.hasPassword);
    if (stillNeedsPassword && sentPassword.length < MIN_PASSWORD) return false;

    const payload = buildPayload(sentForm, sentPassword);
    savingRef.current = true;
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/studio/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as
        | { post?: StudioPost; error?: string }
        | null;

      if (response.status === 401) {
        window.location.assign("/studio/login");
        return false;
      }
      if (!response.ok || !data?.post) {
        setError(data?.error || "Couldn't save your changes. Please try again.");
        setFailedSignature(signatureAtSend);
        return false;
      }

      const saved = data.post;
      setPost(saved);
      setForm((previous) => syncFieldsFromServer(previous, sentForm, saved));
      setBase(syncFieldsFromServer(sentForm, sentForm, saved));
      if (sentPassword.length >= MIN_PASSWORD) {
        setPassword((previous) => (previous === sentPassword ? "" : previous));
      }
      setFailedSignature(null);
      setError(null);
      return true;
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setFailedSignature(signatureAtSend);
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [form, password, post.id, post.hasPassword, post.visibility]);

  // Debounced autosave. The base snapshot is a dependency so edits made while
  // a request is in flight are re-scheduled once that request completes.
  React.useEffect(() => {
    if (!canAutosave || saving || savingRef.current) return;
    if (failedSignature && failedSignature === signature) return;
    const timer = window.setTimeout(() => {
      void performSave();
    }, AUTOSAVE_DELAY);
    return () => window.clearTimeout(timer);
  }, [signature, canAutosave, failedSignature, saving, base, performSave]);

  React.useLayoutEffect(() => {
    if (mode !== "preview") resizeTextarea(titleRef.current);
  }, [form.title, mode]);

  React.useLayoutEffect(() => {
    if (mode !== "preview") resizeTextarea(descriptionRef.current);
  }, [form.description, mode]);

  React.useLayoutEffect(() => {
    if (mode !== "preview") resizeTextarea(contentRef.current, mode === "split" ? 360 : 420);
  }, [form.content, mode]);

  React.useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(
      () => setToast(null),
      toast.tone === "error" ? 4200 : 2400,
    );
    return () => window.clearTimeout(timer);
  }, [toast]);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (deleteOpen) {
        if (!deleting) {
          setDeleteOpen(false);
          setDeleteError(null);
        }
        return;
      }
      if (panelOpen) setPanelOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteOpen, deleting, panelOpen]);

  React.useEffect(() => {
    if (!deleteOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [deleteOpen]);

  function clearFailure() {
    if (error) setError(null);
    if (failedSignature) setFailedSignature(null);
  }

  function updateField<K extends keyof EditorFields>(key: K, value: EditorFields[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    clearFailure();
  }

  function updatePassword(value: string) {
    setPassword(value.slice(0, 200));
    clearFailure();
  }

  function handleTitleChange(value: string) {
    setForm((previous) => {
      const next = { ...previous, title: value };
      if (!slugTouched) next.slug = slugify(value || "untitled");
      return next;
    });
    clearFailure();
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    updateField("slug", value);
  }

  function handleSlugBlur() {
    const normalized = slugify(form.slug.trim() || form.title.trim() || "untitled");
    if (normalized !== form.slug) updateField("slug", normalized);
  }

  function handleVisibilityChange(nextVisibility: PostVisibility) {
    setForm((previous) => ({ ...previous, visibility: nextVisibility }));
    if (nextVisibility !== "private") setPassword("");
    clearFailure();
    if (nextVisibility === "private" && !(post.visibility === "private" && post.hasPassword)) {
      setPanelOpen(true);
      window.setTimeout(() => passwordRef.current?.focus(), 80);
    }
  }

  function handleModeChange(nextMode: EditorMode) {
    setMode(nextMode);
    window.setTimeout(() => {
      if (nextMode !== "preview") contentRef.current?.focus();
    }, 0);
  }

  function handleFormat(action: MarkdownAction) {
    const element = contentRef.current;
    if (!element) return;
    const result = applyMarkdownAction(
      form.content,
      element.selectionStart ?? form.content.length,
      element.selectionEnd ?? form.content.length,
      action,
    );
    updateField("content", result.value);
    window.requestAnimationFrame(() => {
      const node = contentRef.current;
      if (!node) return;
      node.focus();
      node.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  }

  function currentContentSelection(): SelectionSnapshot {
    const element = contentRef.current;
    const value = element?.value ?? form.content;
    const start = Math.max(0, Math.min(element?.selectionStart ?? value.length, value.length));
    const end = Math.max(start, Math.min(element?.selectionEnd ?? value.length, value.length));
    return { start, end, text: value.slice(start, end) };
  }

  function handlePickContentImage() {
    if (uploadingContentImages) return;
    pendingContentSelectionRef.current = currentContentSelection();
    contentFileInputRef.current?.click();
  }

  async function attachContentImages(files: File[], snapshot?: SelectionSnapshot) {
    if (files.length === 0 || uploadingContentImages) return;
    setUploadingContentImages(true);
    try {
      const urls = await Promise.all(files.map((file) => uploadImageFile(file)));
      const element = contentRef.current;
      const currentValue = element?.value ?? form.content;
      const initial = snapshot ?? currentContentSelection();
      let nextValue = currentValue;
      let cursorStart = Math.max(0, Math.min(initial.start, currentValue.length));
      let cursorEnd = Math.max(cursorStart, Math.min(initial.end, currentValue.length));

      urls.forEach((url, index) => {
        const file = files[index];
        const alt =
          files.length === 1 && initial.text.trim()
            ? initial.text
            : altTextFromFilename(file.name);
        const result = insertMarkdownImage(nextValue, cursorStart, cursorEnd, url, alt);
        nextValue = result.value;
        cursorStart = result.selectionStart;
        cursorEnd = result.selectionEnd;
      });

      updateField("content", nextValue);
      setToast({
        message:
          urls.length === 1
            ? "Image attached to post"
            : `${urls.length} images attached to post`,
      });
      window.requestAnimationFrame(() => {
        const node = contentRef.current;
        if (!node) return;
        node.focus();
        node.setSelectionRange(cursorStart, cursorEnd);
      });
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "Couldn't attach that image.",
        tone: "error",
      });
    } finally {
      setUploadingContentImages(false);
    }
  }

  function handleContentFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const snapshot = pendingContentSelectionRef.current ?? undefined;
    pendingContentSelectionRef.current = null;
    event.target.value = "";
    if (files.length > 0) void attachContentImages(files, snapshot);
  }

  function handleContentPaste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    const { images, rejected } = partitionImageFiles(files);
    if (images.length === 0 && !rejected) return;
    if (rejected) {
      event.preventDefault();
      setToast({ message: "Only image files can be attached.", tone: "error" });
      return;
    }
    event.preventDefault();
    void attachContentImages(images, currentContentSelection());
  }

  function handleContentDragOver(event: React.DragEvent<HTMLTextAreaElement>) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!dragActive) setDragActive(true);
  }

  function handleContentDrop(event: React.DragEvent<HTMLTextAreaElement>) {
    setDragActive(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length === 0) return;
    event.preventDefault();
    const { images, rejected } = partitionImageFiles(files);
    if (rejected) {
      setToast({ message: "Only image files can be attached.", tone: "error" });
      return;
    }
    void attachContentImages(images, currentContentSelection());
  }

  async function attachCoverImage(file: File) {
    if (uploadingCoverImage) return;
    if (file.type && !file.type.startsWith("image/")) {
      setToast({ message: "Only image files can be attached.", tone: "error" });
      return;
    }
    setUploadingCoverImage(true);
    try {
      const url = await uploadImageFile(file);
      updateField("coverImage", url);
      setToast({ message: "Cover image attached" });
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : "Couldn't attach that image.",
        tone: "error",
      });
    } finally {
      setUploadingCoverImage(false);
    }
  }

  function handleCoverFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void attachCoverImage(file);
  }

  function handleContentKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      handleFormat("bold");
    } else if (key === "i") {
      event.preventDefault();
      handleFormat("italic");
    } else if (key === "k") {
      event.preventDefault();
      handleFormat("link");
    }
  }

  async function handleManualSave(): Promise<boolean> {
    if (savingRef.current) return false;
    setFailedSignature(null);
    setError(null);

    if (needsNewPassword && password.length < MIN_PASSWORD) {
      setError(
        password.length > 0
          ? `Use at least ${MIN_PASSWORD} characters for the password.`
          : `Add a password of at least ${MIN_PASSWORD} characters before saving this private post.`,
      );
      setFailedSignature(signature);
      setPanelOpen(true);
      window.setTimeout(() => passwordRef.current?.focus(), 60);
      return false;
    }
    if (password.length > 0 && password.length < MIN_PASSWORD) {
      setError(
        `Passwords need at least ${MIN_PASSWORD} characters. Clear the field to keep the current password.`,
      );
      setFailedSignature(signature);
      setPanelOpen(true);
      window.setTimeout(() => passwordRef.current?.focus(), 60);
      return false;
    }
    if (!dirty) {
      setToast({ message: "Everything is already saved" });
      return true;
    }
    return performSave();
  }

  async function handleBack() {
    if (savingRef.current) {
      router.push("/studio");
      return;
    }
    if (dirty) {
      const saved = await handleManualSave();
      if (!saved) return;
    }
    router.push("/studio");
  }

  async function handleCopyLink() {
    if (post.visibility === "draft") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/writing/${post.slug}`);
      setCopied(true);
      setToast({ message: "Post link copied to clipboard" });
    } catch {
      setToast({
        message: "Couldn't copy the link. Open the post and copy the URL instead.",
        tone: "error",
      });
    }
  }

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/studio/posts/${post.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setDeleteError(data?.error || "The post couldn't be deleted. Try again.");
        return;
      }
      setDeleteOpen(false);
      router.push("/studio");
      router.refresh();
    } catch {
      setDeleteError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setDeleting(false);
    }
  }

  const isLive = post.visibility !== "draft";
  const previewTitle = form.title.trim() || "Untitled";
  const previewCover =
    form.coverImage.trim() && /^(https?:\/\/|\/(?!\/))/i.test(form.coverImage.trim())
      ? form.coverImage.trim()
      : null;

  return (
    <div
      className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden bg-background lg:h-dvh"
      onKeyDownCapture={(event) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          event.key.toLowerCase() === "s" &&
          !deleteOpen
        ) {
          event.preventDefault();
          event.stopPropagation();
          void handleManualSave();
        }
      }}
    >
      {/* Editor top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-2.5 backdrop-blur-md sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => void handleBack()}
            aria-label="Back to posts"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden md:inline">Posts</span>
          </button>
          <span className="hidden h-4 w-px bg-border md:block" aria-hidden="true" />
          <SaveStatus
            saving={saving}
            hasError={hasError}
            blockedByPassword={blockedByPassword}
            needsNewPassword={needsNewPassword}
            passwordInvalid={passwordInvalid}
            dirty={dirty}
            fieldsDirty={fieldsDirty}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <div
            role="group"
            aria-label="Editor view"
            className="hidden items-center rounded-md border border-border bg-surface p-0.5 sm:inline-flex"
          >
            {(
              [
                { value: "write", label: "Write", icon: PenLine },
                { value: "preview", label: "Preview", icon: Eye },
                { value: "split", label: "Split", icon: Columns2 },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = mode === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleModeChange(item.value)}
                  aria-pressed={active}
                  title={`${item.label} view`}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    active
                      ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center rounded-md border border-border bg-surface p-0.5 sm:hidden">
            {(
              [
                { value: "write", label: "Write", icon: PenLine },
                { value: "preview", label: "Preview", icon: Eye },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = mode === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleModeChange(item.value)}
                  aria-pressed={active}
                  aria-label={`${item.label} view`}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                    active
                      ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                      : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <span className="mx-1 hidden h-4 w-px bg-border xl:block" aria-hidden="true" />

          {isLive && (
            <>
              <a
                href={`/writing/${post.slug}`}
                target="_blank"
                rel="noreferrer"
                title="Open the currently saved version"
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden xl:inline">View saved</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                title="Copy post link"
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {copied ? (
                  <Check className="size-3.5 text-accent" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Link2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="hidden xl:inline">{copied ? "Copied" : "Copy link"}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
          >
            {form.visibility === "private" ? (
              <Lock className="size-3.5 text-amber-600 dark:text-amber-400" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Settings2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Post settings</span>
          </button>

          <button
            type="button"
            onClick={() => void handleManualSave()}
            disabled={saving}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {saving ? (
              <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Save className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{saving ? "Saving…" : "Save"}</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Writing / preview column */}
        <section className="flex min-w-0 flex-1 flex-col" aria-label="Post editor">
          {error && (
            <div
              role="alert"
              className="flex shrink-0 items-start justify-between gap-3 border-b border-red-500/20 bg-red-500/[0.06] px-4 py-2.5 text-xs leading-relaxed text-red-700 dark:text-red-400 sm:px-6"
            >
              <div className="flex items-start gap-2">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="shrink-0 rounded-sm p-0.5 transition-colors hover:bg-red-500/10"
              >
                <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto">
            {mode === "preview" ? (
              <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-10 lg:px-14">
                <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
                  <span className="uppercase tracking-[0.06em] text-accent">
                    {form.category.trim() || "Essay"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{form.date ? formatArticleDate(form.date) : "No date"}</span>
                  <span aria-hidden="true">·</span>
                  <span>{readingMinutes} min read</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[9px] uppercase tracking-[0.07em]">
                    Preview
                  </span>
                </div>
                <h1 className="text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[2.25rem]">
                  {previewTitle}
                </h1>
                {form.description.trim() && (
                  <p className="mt-3 text-[16px] leading-[1.7] text-muted-foreground text-pretty">
                    {form.description.trim()}
                  </p>
                )}
                {previewCover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewCover}
                    alt=""
                    className="mt-8 aspect-[16/9] w-full rounded-md border border-border object-cover"
                  />
                )}
                <div className="mt-9 border-t border-border pt-2">
                  {form.content.trim() ? (
                    <MarkdownContent markdown={form.content} />
                  ) : (
                    <div className="py-12 text-center">
                      <PenLine className="mx-auto size-5 text-muted-foreground/50" strokeWidth={1.75} aria-hidden="true" />
                      <p className="mt-3 text-sm text-muted-foreground">
                        Nothing to preview yet. Switch back to Write and start typing.
                      </p>
                    </div>
                  )}
                </div>
                <p className="mt-10 rounded-md border border-dashed border-border bg-surface/40 px-4 py-3 text-center font-mono text-[10px] uppercase tracking-[0.07em] text-muted-foreground">
                  Live preview · This is how the saved post will read
                </p>
              </div>
            ) : (
              <div
                className={cn(
                  "mx-auto w-full px-4 pb-24 pt-8 sm:px-8 lg:pt-10",
                  mode === "split" ? "max-w-6xl" : "max-w-3xl",
                )}
              >
                {/* Title + excerpt */}
                <div className="px-1">
                  <textarea
                    ref={titleRef}
                    value={form.title}
                    onChange={(event) => handleTitleChange(event.target.value)}
                    onInput={(event) => resizeTextarea(event.currentTarget)}
                    rows={1}
                    maxLength={180}
                    placeholder="Post title…"
                    aria-label="Post title"
                    className="block w-full resize-none overflow-hidden bg-transparent text-[1.85rem] font-semibold leading-[1.16] tracking-[-0.03em] text-foreground outline-none placeholder:text-muted-foreground/35 sm:text-[2.2rem]"
                  />
                  <textarea
                    ref={descriptionRef}
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                    onInput={(event) => resizeTextarea(event.currentTarget)}
                    rows={2}
                    maxLength={500}
                    placeholder="Add a short excerpt — shown on the writing page."
                    aria-label="Post excerpt"
                    className="mt-4 block w-full resize-none overflow-hidden bg-transparent text-[15px] leading-[1.65] text-muted-foreground outline-none placeholder:text-muted-foreground/45"
                  />
                </div>

                <div className={cn("mt-7", mode === "split" && "grid grid-cols-1 gap-6 md:grid-cols-2")}>
                  <div className="min-w-0">
                    <input
                      ref={contentFileInputRef}
                      type="file"
                      accept={ACCEPTED_IMAGE_TYPES}
                      multiple
                      tabIndex={-1}
                      aria-hidden="true"
                      className="sr-only"
                      onChange={handleContentFileInputChange}
                    />

                    {/* Sticky formatting toolbar */}
                    <div className="sticky top-0 z-20 -mx-1 bg-background/95 px-1 py-2 backdrop-blur-sm">
                      <div
                        role="toolbar"
                        aria-label="Formatting"
                        className="flex flex-wrap items-center gap-0.5 rounded-t-lg border border-border bg-surface/85 px-1.5 py-1.5"
                      >
                        {TOOLBAR_GROUPS.map((group, groupIndex) => (
                          <React.Fragment key={groupIndex}>
                            {groupIndex > 0 && (
                              <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
                            )}
                            {group.map((item) => {
                              const isImageAction = item.action === "image";
                              return (
                                <ToolbarButton
                                  key={item.action}
                                  label={item.label}
                                  shortcut={item.shortcut}
                                  icon={item.icon}
                                  busy={isImageAction && uploadingContentImages}
                                  disabled={isImageAction && uploadingContentImages}
                                  onClick={
                                    isImageAction
                                      ? handlePickContentImage
                                      : () => handleFormat(item.action)
                                  }
                                />
                              );
                            })}
                          </React.Fragment>
                        ))}
                        <span className="ml-auto hidden items-center gap-1.5 pr-1.5 font-mono text-[9px] uppercase tracking-[0.07em] text-muted-foreground/70 lg:inline-flex">
                          Markdown
                        </span>
                      </div>
                    </div>

                    <textarea
                      ref={contentRef}
                      value={form.content}
                      onChange={(event) => updateField("content", event.target.value)}
                      onInput={(event) =>
                        resizeTextarea(event.currentTarget, mode === "split" ? 360 : 420)
                      }
                      onKeyDown={handleContentKeyDown}
                      onPaste={handleContentPaste}
                      onDragOver={handleContentDragOver}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={handleContentDrop}
                      rows={11}
                      spellCheck
                      placeholder="Start writing…"
                      aria-label="Post content"
                      className={cn(
                        "block min-h-[420px] w-full resize-none rounded-b-lg border border-t-0 border-border bg-surface-elevated px-5 py-5 text-[1.02rem] leading-[1.85] text-foreground/90 outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-accent/50 sm:px-7 sm:py-6",
                        dragActive && "border-accent bg-accent-muted/30 ring-2 ring-accent/15",
                      )}
                    />
                    <p className="mt-2.5 px-1 text-[11px] leading-relaxed text-muted-foreground/75">
                      Markdown supported. Attach images with the image button, paste, or drop them here. Changes save automatically.
                    </p>
                  </div>

                  {mode === "split" && (
                    <div className="min-w-0">
                      <div className="sticky top-0 z-20 -mx-1 flex h-[49px] items-center justify-between bg-background/95 px-3 backdrop-blur-sm">
                        <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">
                          Live preview
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.07em] text-muted-foreground/65">
                          <Eye className="size-3" strokeWidth={1.75} aria-hidden="true" />
                          Reader view
                        </span>
                      </div>
                      <div className="min-h-[420px] rounded-lg border border-border bg-surface-elevated px-5 py-6 sm:px-6">
                        <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-accent">
                          {form.category.trim() || "Essay"}
                        </div>
                        <h2 className="mt-2 text-[1.3rem] font-semibold leading-[1.25] tracking-[-0.02em] text-foreground">
                          {previewTitle}
                        </h2>
                        {form.description.trim() && (
                          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                            {form.description.trim()}
                          </p>
                        )}
                        <div className="mt-5 border-t border-border pt-1">
                          {form.content.trim() ? (
                            <MarkdownContent markdown={form.content} />
                          ) : (
                            <p className="py-10 text-center text-xs italic text-muted-foreground/70">
                              Your formatted post will appear here as you write.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Word count status bar */}
          <footer className="flex h-8 shrink-0 items-center justify-between gap-4 border-t border-border bg-background px-3 font-mono text-[10px] text-muted-foreground tabular-nums sm:px-5">
            <div className="flex items-center gap-3">
              <span>{words} {words === 1 ? "word" : "words"}</span>
              <span aria-hidden="true">·</span>
              <span>{readingMinutes} min read</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline">{form.content.length} characters</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  saving ? "animate-pulse bg-amber-500" : error ? "bg-red-500" : dirty ? "bg-amber-500" : "bg-accent",
                )}
                aria-hidden="true"
              />
              <span>{saving ? "Saving" : error ? "Save failed" : dirty ? "Waiting to save" : "All changes saved"}</span>
            </div>
          </footer>
        </section>

        {/* Settings panel */}
        {panelOpen && (
          <button
            type="button"
            aria-label="Close post settings"
            onClick={() => setPanelOpen(false)}
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px] lg:hidden"
          />
        )}
        <aside
          aria-label="Post settings"
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-[min(100%,370px)] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-200 ease-out lg:static lg:z-auto lg:w-[340px] lg:shrink-0 lg:translate-x-0 lg:shadow-none",
            panelOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">
              <Settings2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              Post settings
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Close post settings"
              className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="hidden font-mono text-[10px] text-muted-foreground lg:inline-flex lg:items-center lg:gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  post.visibility === "public"
                    ? "bg-accent"
                    : post.visibility === "private"
                      ? "bg-amber-500"
                      : "bg-muted-foreground/50",
                )}
                aria-hidden="true"
              />
              {post.visibility === "public" ? "Published" : post.visibility === "private" ? "Protected" : "Draft"}
            </span>
          </div>

          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-500/20 bg-red-500/[0.06] px-3 py-2.5 text-xs leading-relaxed text-red-700 dark:text-red-400 lg:hidden"
              >
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Visibility */}
            <fieldset>
              <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">
                Visibility
              </legend>
              <div className="space-y-2" role="radiogroup" aria-label="Post visibility">
                {VISIBILITY_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = form.visibility === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleVisibilityChange(option.value)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-md border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        active
                          ? "border-accent/50 bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-accent/10"
                          : "border-border bg-surface/30 hover:border-border-strong hover:bg-surface/70",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border",
                          active
                            ? option.value === "private"
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                              : "border-accent/25 bg-accent-muted text-accent"
                            : "border-border bg-background text-muted-foreground",
                        )}
                      >
                        <Icon className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-medium text-foreground">{option.label}</span>
                          <span
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded-full border",
                              active ? "border-accent bg-accent text-accent-foreground" : "border-border-strong",
                            )}
                            aria-hidden="true"
                          >
                            {active && <Check className="size-2.5" strokeWidth={3} />}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {form.visibility === "private" && (
                <div className="mt-3 rounded-md border border-border bg-surface/45 p-3.5">
                  <label htmlFor="post-password" className={LABEL_CLASS}>
                    <span className="inline-flex items-center gap-1.5">
                      <KeyRound className="size-3.5 text-amber-600 dark:text-amber-400" strokeWidth={1.9} aria-hidden="true" />
                      {needsNewPassword ? "Set a password" : "Password"}
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      ref={passwordRef}
                      id="post-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => updatePassword(event.target.value)}
                      autoComplete="new-password"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={200}
                      placeholder={
                        needsNewPassword
                          ? `At least ${MIN_PASSWORD} characters`
                          : "Leave blank to keep current password"
                      }
                      aria-invalid={passwordInvalid || (needsNewPassword && password.length === 0 && hasError)}
                      aria-describedby="post-password-hint"
                      className={cn(INPUT_CLASS, "pr-10 font-mono text-xs")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
                    >
                      {showPassword ? (
                        <EyeOff className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Eye className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div id="post-password-hint" className="mt-2 space-y-1.5">
                    {needsNewPassword ? (
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        Required before this post can be saved as private. Readers
                        enter it once per browser for 12 hours.
                      </p>
                    ) : (
                      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={1.9} aria-hidden="true" />
                        <span>Password protection is on. Type a new password only if you want to replace it.</span>
                      </p>
                    )}

                    {passwordInvalid && (
                      <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        {MIN_PASSWORD - password.length} more {MIN_PASSWORD - password.length === 1 ? "character" : "characters"} needed.
                      </p>
                    )}
                    {passwordWillBeSaved && (
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-accent">
                        <Check className="size-3" strokeWidth={2.2} aria-hidden="true" />
                        {needsNewPassword ? "Password will be set when this saves." : "New password will replace the current one when this saves."}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </fieldset>

            <div className="h-px bg-border" />

            {/* Post details */}
            <div className="space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">
                Post details
              </div>

              <div>
                <label htmlFor="post-slug" className={LABEL_CLASS}>
                  URL slug
                </label>
                <div className="flex items-center rounded-md border border-border bg-surface-elevated focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15">
                  <span className="shrink-0 pl-3 font-mono text-[11px] text-muted-foreground/75">
                    /writing/
                  </span>
                  <input
                    id="post-slug"
                    value={form.slug}
                    onChange={(event) => handleSlugChange(event.target.value)}
                    onBlur={handleSlugBlur}
                    maxLength={140}
                    spellCheck={false}
                    autoCapitalize="none"
                    className="h-9 min-w-0 flex-1 bg-transparent px-1 pr-3 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/50"
                    placeholder="untitled"
                  />
                </div>
                <p className={HINT_CLASS}>
                  {post.visibility === "draft"
                    ? "The link goes live once the post is public or private."
                    : `Live at /writing/${post.slug}. Changing the slug changes the link.`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="post-date" className={LABEL_CLASS}>
                    Publish date
                  </label>
                  <input
                    id="post-date"
                    type="date"
                    value={form.date}
                    onChange={(event) => updateField("date", event.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="post-category" className={LABEL_CLASS}>
                    Category
                  </label>
                  <input
                    id="post-category"
                    value={form.category}
                    onChange={(event) => updateField("category", event.target.value)}
                    maxLength={60}
                    list="studio-category-suggestions"
                    placeholder="Essay"
                    className={INPUT_CLASS}
                  />
                  <datalist id="studio-category-suggestions">
                    <option value="Essay" />
                    <option value="Engineering" />
                    <option value="Product" />
                    <option value="Design" />
                    <option value="Notes" />
                    <option value="Journal" />
                  </datalist>
                </div>
              </div>

              <div>
                <label htmlFor="post-tags" className={LABEL_CLASS}>
                  Tags
                </label>
                <input
                  id="post-tags"
                  value={form.tagsInput}
                  onChange={(event) => updateField("tagsInput", event.target.value)}
                  placeholder="AI, Design, Notes"
                  className={INPUT_CLASS}
                />
                <p className={HINT_CLASS}>Separate with commas. Up to 12 tags.</p>
              </div>

              <div>
                <label htmlFor="post-cover" className={LABEL_CLASS}>
                  Cover image <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                {previewCover && (
                  <div className="mb-2.5 overflow-hidden rounded-md border border-border bg-surface">
                    {/* Covers can be uploaded media or external URLs. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewCover}
                      alt="Cover preview"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => coverFileInputRef.current?.click()}
                    disabled={uploadingCoverImage}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {uploadingCoverImage ? (
                      <LoaderCircle className="size-3.5 animate-spin" strokeWidth={1.9} aria-hidden="true" />
                    ) : (
                      <Upload className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>
                      {uploadingCoverImage
                        ? "Uploading…"
                        : form.coverImage.trim()
                          ? "Replace cover"
                          : "Upload cover"}
                    </span>
                  </button>
                  {form.coverImage.trim() && (
                    <button
                      type="button"
                      onClick={() => updateField("coverImage", "")}
                      disabled={uploadingCoverImage}
                      className="inline-flex h-8 items-center rounded-md px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Remove
                    </button>
                  )}
                  <input
                    ref={coverFileInputRef}
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="sr-only"
                    onChange={handleCoverFileInputChange}
                  />
                </div>
                <input
                  id="post-cover"
                  value={form.coverImage}
                  onChange={(event) => updateField("coverImage", event.target.value)}
                  maxLength={500}
                  placeholder="https://… or upload above"
                  spellCheck={false}
                  className={cn(INPUT_CLASS, "mt-2.5 font-mono text-xs")}
                />
                <p className={HINT_CLASS}>
                  Shown at the top of the post and in link previews. JPEG, PNG, WebP, GIF, or AVIF up to {MAX_IMAGE_UPLOAD_LABEL}.
                </p>
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setDeleteOpen(true);
                }}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-border bg-background text-xs font-medium text-red-700 transition-colors hover:border-red-500/30 hover:bg-red-500/[0.05] dark:text-red-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                Delete this post
              </button>
              <p className="text-center font-mono text-[10px] text-muted-foreground/75">
                <span suppressHydrationWarning>Last saved {formatRelativeTime(post.updatedAt)}</span>
              </p>
            </div>
          </div>

          <div className="shrink-0 border-t border-border p-4 lg:hidden">
            <button
              type="button"
              onClick={() => void handleManualSave()}
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {saving ? (
                <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Save className="size-4" strokeWidth={1.9} aria-hidden="true" />
              )}
              <span>{saving ? "Saving…" : "Save changes"}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Delete confirmation */}
      {deleteOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-delete-title"
        >
          <button
            type="button"
            aria-label="Cancel delete"
            onClick={() => {
              if (!deleting) {
                setDeleteOpen(false);
                setDeleteError(null);
              }
            }}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <div className="relative w-full max-w-md rounded-lg border border-border bg-surface-elevated p-6 shadow-2xl">
            <div className="flex size-10 items-center justify-center rounded-md border border-red-500/20 bg-red-500/[0.07] text-red-600 dark:text-red-400">
              <TriangleAlert className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 id="editor-delete-title" className="mt-4 text-xl font-semibold leading-snug tracking-[-0.02em] text-foreground">
              Delete “{post.title}”?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This permanently removes the post, its content, and any private
              password. This can&apos;t be undone.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs leading-relaxed text-red-700 dark:text-red-400"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Keep post
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-xs font-medium text-white transition-all hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {deleting ? (
                  <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Trash2 className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                )}
                <span>{deleting ? "Deleting…" : "Delete forever"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role={toast.tone === "error" ? "alert" : "status"}
          aria-live={toast.tone === "error" ? "assertive" : "polite"}
          className={cn(
            "fixed bottom-6 left-1/2 z-[80] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium shadow-xl",
            toast.tone === "error"
              ? "border-red-500/30 bg-red-600 text-white"
              : "border-border bg-primary text-primary-foreground",
          )}
        >
          {toast.tone === "error" ? (
            <CircleAlert className="size-3.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
          ) : (
            <Check className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
