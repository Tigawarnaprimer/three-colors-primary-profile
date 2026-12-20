// Helper isi artikel.
// Kolom `isi` di database tetap bertipe text. Isinya sekarang berupa HTML
// sederhana (<p>, <strong>, <ul>, <ol>, dst). Artikel lama yang masih teks
// biasa otomatis diubah menjadi paragraf lewat fungsi ini.

const HTML_TAG_PATTERN =
  /<\/?(p|br|ul|ol|li|h[1-6]|strong|b|em|i|u|s|div|a|blockquote)\b/i;

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function isHtmlContent(text: string) {
  return HTML_TAG_PATTERN.test(text);
}

/**
 * Jika `text` sudah HTML, dikembalikan apa adanya.
 * Jika teks biasa, setiap baris menjadi satu paragraf.
 */
export function toEditorHtml(text: string | null | undefined) {
  const value = (text ?? "").trim();

  if (!value) return "";

  if (isHtmlContent(value)) return value;

  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}