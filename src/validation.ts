const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function generateCode(length = 6, random = Math.random): string {
  if (!Number.isInteger(length) || length < 4 || length > 10) {
    throw new RangeError("code length must be between 4 and 10");
  }

  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return code;
}
export function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidCode(value: string): boolean {
  return /^[A-Za-z0-9]{4,10}$/.test(value);
}
