// Gmail blocks these extensions outright — even inside .zip/.tar/.gz archives —
// for security reasons. Anything NOT on this list is fair game, so we use a
// denylist rather than trying to enumerate every allowed type.
// Source: https://support.google.com/mail/answer/6590
export const GMAIL_BLOCKED_EXTENSIONS = [
  "ade",
  "adp",
  "apk",
  "appx",
  "appxbundle",
  "bat",
  "cab",
  "chm",
  "cmd",
  "com",
  "cpl",
  "diagcab",
  "diagcfg",
  "diagpkg",
  "dll",
  "dmg",
  "ex",
  "ex_",
  "exe",
  "hta",
  "img",
  "ins",
  "isp",
  "iso",
  "jar",
  "jnlp",
  "js",
  "jse",
  "lib",
  "lnk",
  "mde",
  "mjs",
  "msc",
  "msi",
  "msix",
  "msixbundle",
  "msp",
  "mst",
  "nsh",
  "pif",
  "ps1",
  "scr",
  "sct",
  "shb",
  "sys",
  "vb",
  "vbe",
  "vbs",
  "vhd",
  "vxd",
  "wsc",
  "wsf",
  "wsh",
  "xll",
] as const;

// Gmail's outgoing attachment cap is 25MB, measured on the raw file size.
// Once base64-encoded for the MIME message that grows by ~33%, so a file
// right at 25MB can occasionally bounce. Lower this if you want zero risk.
export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

export function getFileExtension(fileName: string): string {
  const parts = fileName.split(".");
  return parts.length > 1 ? parts[parts.length - 1]!.toLowerCase() : "";
}

export type AttachmentValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

export function validateGmailAttachment(file: {
  name: string;
  size: number;
}): AttachmentValidationResult {
  const ext = getFileExtension(file.name);

  if ((GMAIL_BLOCKED_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      ok: false,
      reason: `.${ext} files can't be sent as Gmail attachments`,
    };
  }

  if (file.size > MAX_ATTACHMENT_BYTES) {
    return {
      ok: false,
      reason: "File is larger than Gmail's 25MB attachment limit",
    };
  }

  return { ok: true };
}
