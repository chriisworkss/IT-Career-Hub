export function base64Encode(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  return btoa(binary);
}
export function base64Decode(text: string) {
  const clean = text.replace(/\s/g, "");
  if (
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
      clean,
    )
  )
    throw new Error("Enter standard Base64 with valid padding.");
  return new TextDecoder("utf-8", { fatal: true }).decode(
    Uint8Array.from(atob(clean), (char) => char.charCodeAt(0)),
  );
}
export function passwordAdvice(text: string) {
  const length = Array.from(text).length;
  const repeated =
    /(.)\1{2,}|password|qwerty|1234|abcd/i.test(text) ||
    /^(\w{1,5})\1+$/i.test(text);
  return length < 12
    ? "Short example. Length gives an attacker fewer possibilities."
    : repeated
      ? "Predictable pattern detected. Repeated characters and familiar sequences reduce variety."
      : "Longer example without the basic patterns checked here. This heuristic cannot predict how quickly an example could be guessed.";
}
export function numericInput(value: string) {
  if (!value.trim())
    throw new Error("Enter a number in every calculation field.");
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error("Enter a finite number.");
  return number;
}
