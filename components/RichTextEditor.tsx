"use client";

import {
  ClipboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
};

type ToolButton = {
  title: string;
  label: ReactNode;
  command: string;
  arg?: string;
  stateKey?: string;
};

// Perintah yang statusnya (aktif/tidak) ditampilkan di toolbar
const STATE_COMMANDS = [
  "bold",
  "italic",
  "underline",
  "strikeThrough",
  "insertOrderedList",
  "insertUnorderedList",
  "justifyLeft",
  "justifyCenter",
  "justifyRight",
  "justifyFull",
];

const TEXT_BUTTONS: ToolButton[] = [
  {
    title: "Tebal (Ctrl+B)",
    label: <span className="font-bold">B</span>,
    command: "bold",
    stateKey: "bold",
  },
  {
    title: "Miring (Ctrl+I)",
    label: <span className="italic font-serif">I</span>,
    command: "italic",
    stateKey: "italic",
  },
  {
    title: "Garis bawah (Ctrl+U)",
    label: <span className="underline">U</span>,
    command: "underline",
    stateKey: "underline",
  },
  {
    title: "Coret",
    label: <span className="line-through">S</span>,
    command: "strikeThrough",
    stateKey: "strikeThrough",
  },
];

const LIST_BUTTONS: ToolButton[] = [
  {
    title: "Daftar poin (•)",
    label: "•",
    command: "insertUnorderedList",
    stateKey: "insertUnorderedList",
  },
  {
    title: "Geser ke dalam (sub-poin)",
    label: "→",
    command: "indent",
  },
  {
    title: "Geser ke luar",
    label: "←",
    command: "outdent",
  },
];

const ORDERED_STYLES = [
  { title: "Daftar angka (1, 2, 3)", label: "1.", type: "decimal" },
  { title: "Daftar huruf besar (A, B, C)", label: "A.", type: "upper-alpha" },
  { title: "Daftar huruf kecil (a, b, c)", label: "a.", type: "lower-alpha" },
  { title: "Daftar romawi (i, ii, iii)", label: "i.", type: "lower-roman" },
];

const ALIGN_BUTTONS: ToolButton[] = [
  {
    title: "Rata kiri",
    label: "⇤",
    command: "justifyLeft",
    stateKey: "justifyLeft",
  },
  {
    title: "Rata tengah",
    label: "↔",
    command: "justifyCenter",
    stateKey: "justifyCenter",
  },
  {
    title: "Rata kanan",
    label: "⇥",
    command: "justifyRight",
    stateKey: "justifyRight",
  },
  {
    title: "Rata kiri-kanan",
    label: "≡",
    command: "justifyFull",
    stateKey: "justifyFull",
  },
];

const EDITOR_STYLE = `
.rte-content { line-height: 1.75; color: #374151; font-size: 0.9rem; }
.rte-content:empty::before {
  content: attr(data-placeholder);
  color: #9ca3af;
  pointer-events: none;
}
.rte-content p { margin: 0 0 0.85rem; }
.rte-content h2 { font-size: 1.35rem; font-weight: 700; color: #172554; margin: 1.1rem 0 0.6rem; line-height: 1.3; }
.rte-content h3 { font-size: 1.1rem; font-weight: 700; color: #172554; margin: 1rem 0 0.5rem; line-height: 1.3; }
.rte-content strong, .rte-content b { font-weight: 700; }
.rte-content em, .rte-content i { font-style: italic; }
.rte-content ul { list-style: disc; padding-left: 1.6rem; margin: 0 0 0.85rem; }
.rte-content ol { list-style: decimal; padding-left: 1.6rem; margin: 0 0 0.85rem; }
.rte-content ul ul { list-style: circle; margin-bottom: 0; }
.rte-content ol ol { list-style: lower-alpha; margin-bottom: 0; }
.rte-content li { margin: 0.2rem 0; }
.rte-content a { color: #1d4ed8; text-decoration: underline; }
.rte-content blockquote { border-left: 3px solid #d1d5db; padding-left: 1rem; color: #6b7280; margin: 0 0 0.85rem; }
`;

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi artikel di sini...",
  minHeight = 260,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRange = useRef<Range | null>(null);

  const [active, setActive] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState("p");
  const [listStyle, setListStyle] = useState("");

  // Sinkronkan isi editor saat value berubah dari luar
  // (misalnya saat klik Edit atau reset form).
  useEffect(() => {
    const el = editorRef.current;

    if (el && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value]);

  // Enter membuat <p>, bukan <div>
  useEffect(() => {
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      // abaikan jika browser tidak mendukung
    }
  }, []);

  const syncChange = useCallback(() => {
    const el = editorRef.current;

    if (!el) return;

    const hasText = (el.textContent || "").trim().length > 0;

    onChange(hasText ? el.innerHTML : "");
  }, [onChange]);

  const updateActive = useCallback(() => {
    const el = editorRef.current;
    const selection = window.getSelection();

    if (
      !el ||
      !selection ||
      selection.rangeCount === 0 ||
      !selection.anchorNode ||
      !el.contains(selection.anchorNode)
    ) {
      return;
    }

    const next: Record<string, boolean> = {};

    for (const command of STATE_COMMANDS) {
      try {
        next[command] = document.queryCommandState(command);
      } catch {
        next[command] = false;
      }
    }

    let currentBlock = "p";

    try {
      currentBlock =
        document
          .queryCommandValue("formatBlock")
          .toLowerCase()
          .replace(/[<>]/g, "") || "p";
    } catch {
      currentBlock = "p";
    }

    const anchorNode = selection.anchorNode;
    const anchorEl =
      anchorNode.nodeType === 3
        ? anchorNode.parentElement
        : (anchorNode as HTMLElement);
    const currentOl = anchorEl?.closest("ol");

    setListStyle(
      currentOl && el.contains(currentOl)
        ? window.getComputedStyle(currentOl).listStyleType
        : ""
    );

    setActive(next);
    setBlock(currentBlock);
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", updateActive);

    return () => {
      document.removeEventListener("selectionchange", updateActive);
    };
  }, [updateActive]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();

    document.execCommand(command, false, arg);

    syncChange();
    updateActive();
  };

  // Terapkan daftar bernomor dengan gaya tertentu (angka / huruf / romawi).
  // Klik gaya yang sama sekali lagi untuk melepas daftar.
  const applyOrderedStyle = (type: string) => {
    const el = editorRef.current;

    if (!el) return;

    el.focus();

    const getList = (): HTMLElement | null => {
      const sel = window.getSelection();

      if (!sel || !sel.anchorNode) return null;

      const node = sel.anchorNode;
      const element =
        node.nodeType === 3
          ? node.parentElement
          : (node as HTMLElement);

      const list = element?.closest("ol,ul") as HTMLElement | null;

      return list && el.contains(list) ? list : null;
    };

    let list = getList();

    // Sudah daftar dengan gaya yang sama -> lepas daftar
    if (
      list &&
      list.tagName === "OL" &&
      window.getComputedStyle(list).listStyleType === type
    ) {
      document.execCommand("insertOrderedList");
      syncChange();
      updateActive();
      return;
    }

    // Belum daftar, atau masih daftar poin -> jadikan daftar bernomor
    if (!list || list.tagName === "UL") {
      document.execCommand("insertOrderedList");
      list = getList();
    }

    if (list && list.tagName === "OL") {
      list.style.listStyleType = type;
    }

    syncChange();
    updateActive();
  };

  const handleBlockChange = (tag: string) => {
    exec("formatBlock", `<${tag}>`);
  };

  const handleLink = () => {
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0) {
      savedRange.current = selection.getRangeAt(0).cloneRange();
    }

    const url = window.prompt(
      "Masukkan alamat tautan (contoh: https://contoh.com)"
    );

    if (!url || !url.trim()) return;

    const clean = /^(https?:|mailto:|tel:)/i.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;

    editorRef.current?.focus();

    if (savedRange.current) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(savedRange.current);
    }

    exec("createLink", clean);
  };

  // Paste sebagai teks biasa supaya format dari Word/web
  // tidak ikut terbawa (penyebab teks kadang bold kadang tidak).
  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();

    const text = e.clipboardData.getData("text/plain");

    if (!text) return;

    const escape = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      document.execCommand("insertText", false, lines[0] ?? "");
    } else {
      const html = lines.map((line) => `<p>${escape(line)}</p>`).join("");
      document.execCommand("insertHTML", false, html);
    }

    syncChange();
  };

  const renderButton = (button: ToolButton) => {
    const isActive = button.stateKey ? active[button.stateKey] : false;

    return (
      <button
        key={button.command + button.title}
        type="button"
        title={button.title}
        aria-label={button.title}
        // mousedown dicegah agar seleksi teks tidak hilang saat klik tombol
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => exec(button.command, button.arg)}
        className={`min-w-[34px] h-9 px-2 rounded-md text-sm transition flex items-center justify-center ${
          isActive
            ? "bg-blue-100 text-blue-700"
            : "text-gray-600 hover:bg-gray-100"
        }`}
      >
        {button.label}
      </button>
    );
  };

  const divider = (key: string) => (
    <span key={key} className="w-px h-6 bg-gray-200 mx-1" />
  );

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
      <style>{EDITOR_STYLE}</style>

      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50">
        <select
          value={["h2", "h3"].includes(block) ? block : "p"}
          onChange={(e) => handleBlockChange(e.target.value)}
          className="h-9 px-2 mr-1 border border-gray-200 rounded-md text-xs bg-white outline-none text-gray-600"
          title="Gaya paragraf"
        >
          <option value="p">Paragraf</option>
          <option value="h2">Judul Besar</option>
          <option value="h3">Sub Judul</option>
        </select>

        {divider("d1")}

        {TEXT_BUTTONS.map(renderButton)}

        {divider("d2")}

        {ORDERED_STYLES.map((item) => (
          <button
            key={item.type}
            type="button"
            title={item.title}
            aria-label={item.title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyOrderedStyle(item.type)}
            className={`min-w-[34px] h-9 px-2 rounded-md text-sm transition flex items-center justify-center ${
              listStyle === item.type
                ? "bg-blue-100 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {item.label}
          </button>
        ))}

        {LIST_BUTTONS.map(renderButton)}

        {divider("d3")}

        {ALIGN_BUTTONS.map(renderButton)}

        {divider("d4")}

        <button
          type="button"
          title="Sisipkan tautan"
          aria-label="Sisipkan tautan"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleLink}
          className="min-w-[34px] h-9 px-2 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
        >
          Link
        </button>

        <button
          type="button"
          title="Hapus format teks"
          aria-label="Hapus format teks"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("removeFormat")}
          className="min-w-[34px] h-9 px-2 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
        >
          Bersihkan
        </button>

        {divider("d5")}

        <button
          type="button"
          title="Urungkan (Ctrl+Z)"
          aria-label="Urungkan"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("undo")}
          className="min-w-[34px] h-9 px-2 rounded-md text-sm text-gray-600 hover:bg-gray-100 transition"
        >
          ↶
        </button>

        <button
          type="button"
          title="Ulangi (Ctrl+Y)"
          aria-label="Ulangi"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("redo")}
          className="min-w-[34px] h-9 px-2 rounded-md text-sm text-gray-600 hover:bg-gray-100 transition"
        >
          ↷
        </button>
      </div>

      {/* EDITOR AREA */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={syncChange}
        onBlur={syncChange}
        onPaste={handlePaste}
        onKeyUp={updateActive}
        onMouseUp={updateActive}
        style={{ minHeight }}
        className="rte-content px-4 py-3 outline-none overflow-y-auto max-h-[520px]"
      />
    </div>
  );
}
