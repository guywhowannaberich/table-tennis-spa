import { read, write } from "./storage.js";

// Бүртгэл, нэвтрэлт, профайлын мэдээллийг хөтчийн localStorage-д хадгална (сервер байхгүй).
//   pp_accounts — { "и-мэйл": бүртгэл } (нэг хөтөч дээр олон бүртгэл байж болно)
//   pp_session  — одоо нэвтэрсэн хэрэглэгчийн и-мэйл
// Нууц үгийг шууд биш, SHA-256 hash болгож хадгална (жинхэнэ системд энэ нь серверт хийгдэнэ).
const ACCOUNTS_KEY = "pp_accounts";
const SESSION_KEY = "pp_session";

const notify = () => window.dispatchEvent(new Event("auth-change"));
const normEmail = (email) => String(email).trim().toLowerCase();

async function hashPassword(email, password) {
  const bytes = new TextEncoder().encode(`${normEmail(email)}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Одоо нэвтэрсэн хэрэглэгч (нууц үгийн hash-гүйгээр) эсвэл null
export function getUser() {
  const email = read(SESSION_KEY, null);
  if (!email) return null;
  const acc = read(ACCOUNTS_KEY, {})[email];
  if (!acc) return null;
  const { passHash, ...user } = acc;
  return user;
}

export const isLoggedIn = () => Boolean(getUser());

// Шинэ бүртгэл. Амжилттай бол автоматаар нэвтэрнэ.
export async function register({ name, email, password, gender, birthYear, clubId, rank, rating, hand, grip, phone }) {
  const accounts = read(ACCOUNTS_KEY, {});
  const key = normEmail(email);
  if (accounts[key]) return { error: "auth.err.exists" };

  accounts[key] = {
    name: name.trim(),
    email: key,
    passHash: await hashPassword(key, password),
    createdAt: new Date().toISOString(),
    photo: null,
    phone: phone?.trim() || "",
    gender,
    birthYear: Number(birthYear),
    clubId: clubId || "",
    rank: rank || "none",
    rating: Number(rating) || 1500,
    hand: hand || "R",
    grip: grip || "sh-off",
    bio: "",
  };
  if (!write(ACCOUNTS_KEY, accounts)) return { error: "auth.err.storage" };
  write(SESSION_KEY, key);
  notify();
  return { ok: true };
}

export async function login(email, password) {
  const key = normEmail(email);
  const acc = read(ACCOUNTS_KEY, {})[key];
  if (!acc || acc.passHash !== (await hashPassword(key, password))) return { error: "auth.err.wrong" };
  write(SESSION_KEY, key);
  notify();
  return { ok: true };
}

// Гарах: бүртгэл, профайл устахгүй, зөвхөн нэвтрэлт дуусна
export function logout() {
  write(SESSION_KEY, null);
  notify();
}

// Нэвтэрсэн хэрэглэгчийн мэдээллийг шинэчилнэ
export function updateUser(patch) {
  const email = read(SESSION_KEY, null);
  const accounts = read(ACCOUNTS_KEY, {});
  if (!accounts[email]) return false;
  accounts[email] = { ...accounts[email], ...patch };
  const ok = write(ACCOUNTS_KEY, accounts);
  if (ok) notify();
  return ok;
}

// Нууц үг солих
export async function changePassword(oldPass, newPass) {
  const email = read(SESSION_KEY, null);
  const accounts = read(ACCOUNTS_KEY, {});
  const acc = accounts[email];
  if (!acc || acc.passHash !== (await hashPassword(email, oldPass))) return { error: "auth.err.oldPass" };
  acc.passHash = await hashPassword(email, newPass);
  write(ACCOUNTS_KEY, accounts);
  return { ok: true };
}
