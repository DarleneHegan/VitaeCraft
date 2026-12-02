/**
 * ============================================================================
 * js/textFormat.js — Utilitas Format Teks Tebal (**bold**)
 * ============================================================================
 * File ini menangani fitur penebalan teks inline ala Markdown (**teks**).
 * Konsep JavaScript yang dipelajari di sini:
 * - Regular Expression (RegExp) untuk mencari pola **...**
 * - Manipulasi String menggunakan .slice()
 * - Pengolahan posisi seleksi kursor (selectionStart & selectionEnd)
 */

/**
 * Memecah string yang mengandung `**teks tebal**` menjadi array segmen:
 * contoh: "Belajar **JS** dasar" ->
 * [
 *   { text: "Belajar ", bold: false },
 *   { text: "JS", bold: true },
 *   { text: " dasar", bold: false }
 * ]
 * Tanda `**` yang tidak berpasangan akan dibiarkan sebagai teks biasa.
 */
export function parseBoldSegments(input) {
  if (!input) return [];

  const segments = [];
  // Regex: cari dua bintang pembuka (**), teks apa saja di dalamnya (minimal 1 karakter,
  // non-greedy dengan +?), lalu dua bintang penutup (**). Flag `g` artinya cari semua.
  const regex = /\*\*([\s\S]+?)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(input)) !== null) {
    // Jika ada teks biasa sebelum tanda **, masukkan dulu sebagai segmen biasa
    if (match.index > lastIndex) {
      segments.push({
        text: input.slice(lastIndex, match.index),
        bold: false,
      });
    }

    // match[1] adalah isi teks di dalam tanda **...**
    segments.push({
      text: match[1],
      bold: true,
    });

    lastIndex = regex.lastIndex;
  }

  // Masukkan sisa teks setelah kecocokan terakhir
  if (lastIndex < input.length) {
    segments.push({
      text: input.slice(lastIndex),
      bold: false,
    });
  }

  return segments.length > 0 ? segments : [{ text: input, bold: false }];
}

/**
 * Menyalakan / mematikan tanda `**...**` di sekitar teks yang sedang diblok
 * atau di posisi kursor (dipakai oleh tombol "B" dan shortcut Ctrl+B).
 */
export function toggleBoldMarkup(value, selectionStart, selectionEnd) {
  const start = Math.max(0, Math.min(selectionStart, value.length));
  const end = Math.max(start, Math.min(selectionEnd, value.length));

  // Jika tidak ada teks yang diblok (kursor diam di satu titik)
  if (start === end) {
    // Jika kursor tepat berada di tengah `****`, hapus tanda bintangnya
    if (
      value.slice(start - 2, start) === "**" &&
      value.slice(end, end + 2) === "**"
    ) {
      return {
        nextValue: value.slice(0, start - 2) + value.slice(end + 2),
        nextStart: start - 2,
        nextEnd: start - 2,
      };
    }

    // Jika tidak, sisipkan `****` dan letakkan kursor di tengahnya
    return {
      nextValue: value.slice(0, start) + "****" + value.slice(end),
      nextStart: start + 2,
      nextEnd: start + 2,
    };
  }

  const selected = value.slice(start, end);

  // Kasus 1: Teks yang diblok sudah mencakup `**...**` -> hapus tanda bintangnya
  if (
    selected.startsWith("**") &&
    selected.endsWith("**") &&
    selected.length >= 4
  ) {
    const inner = selected.slice(2, -2);
    return {
      nextValue: value.slice(0, start) + inner + value.slice(end),
      nextStart: start,
      nextEnd: start + inner.length,
    };
  }

  // Kasus 2: Teks yang diblok persis diapit `**` di kiri & kanannya -> hapus tanda bintangnya
  if (
    value.slice(start - 2, start) === "**" &&
    value.slice(end, end + 2) === "**"
  ) {
    return {
      nextValue: value.slice(0, start - 2) + selected + value.slice(end + 2),
      nextStart: start - 2,
      nextEnd: end - 2,
    };
  }

  // Kasus 3: Bungkus teks dengan `**...**`, sambil menjaga spasi awal/akhir tetap di luar
  const leadingSpaces = selected.match(/^\s*/)?.[0] ?? "";
  const trailingSpaces = selected.match(/\s*$/)?.[0] ?? "";
  const core = selected.slice(
    leadingSpaces.length,
    selected.length - trailingSpaces.length
  );

  if (!core) {
    return {
      nextValue: value.slice(0, start) + "****" + value.slice(end),
      nextStart: start + 2,
      nextEnd: start + 2,
    };
  }

  const wrapped = `${leadingSpaces}**${core}**${trailingSpaces}`;
  return {
    nextValue: value.slice(0, start) + wrapped + value.slice(end),
    nextStart: start + leadingSpaces.length + 2,
    nextEnd: start + leadingSpaces.length + 2 + core.length,
  };
}

/**
 * Helper keamanan (XSS protection):
 * Karena di Vanilla JS kita sering merender string HTML menggunakan `innerHTML`,
 * setiap teks dari input pengguna HARUS di-escape dulu agar karakter seperti
 * `<`, `>`, `&`, atau `"` tidak dianggap sebagai tag HTML oleh browser.
 */
export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Mengubah string dengan markup `**bold**` menjadi string HTML aman
 * (`<strong class="font-bold">...</strong>`) untuk ditampilkan di Pratinjau A4.
 */
export function renderFormattedHtml(text) {
  return parseBoldSegments(text)
    .map((segment) =>
      segment.bold
        ? `<strong class="font-bold">${escapeHtml(segment.text)}</strong>`
        : escapeHtml(segment.text)
    )
    .join("");
}
