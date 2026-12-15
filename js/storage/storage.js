import { playersData } from '../data/players.js';

const PLAYERS_KEY = 'tt_custom_players_v6';
const SQUAD_KEY = 'tt_club_squad_v6';

// 2.10: Бүх тамирчдын жагсаалтыг LocalStorage + анхдагч өгөгдлөөс авах
export function getAllPlayers() {
  const saved = JSON.parse(localStorage.getItem(PLAYERS_KEY) || '[]');
  return [...playersData, ...saved];
}

// 2.12: Шинэ тамирчин бүртгэж хадгалах
export function saveNewPlayer(newPlayer) {
  const saved = JSON.parse(localStorage.getItem(PLAYERS_KEY) || '[]');
  const all = getAllPlayers();
  const nextId = all.length > 0 ? Math.max(...all.map(p => p.id)) + 1 : 1;
  const playerItem = { id: nextId, ...newPlayer };
  saved.push(playerItem);
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(saved));
  return playerItem;
}

// 2.11: Тэмцээнд оролцох шигшээ багийн бүрэлдэхүүн авах
export function getSquad() {
  return JSON.parse(localStorage.getItem(SQUAD_KEY) || '[]');
}

// Шигшээ багт тамирчин нэмэх (давхардуулахгүй)
export function addToSquad(player, role = 'Үндсэн тоглогч') {
  const squad = getSquad();
  if (squad.some(item => item.playerId === player.id)) {
    return false;
  }
  squad.push({
    entryId: Date.now(),
    playerId: player.id,
    name: player.name,
    rankTitle: player.rankTitle,
    grip: player.grip,
    rating: Number(player.rating),
    winRate: Number(((player.wins / player.matches) * 100).toFixed(1)),
    role
  });
  localStorage.setItem(SQUAD_KEY, JSON.stringify(squad));
  return true;
}

// Багийн бүрэлдэхүүнээс хасах
export function removeFromSquad(entryId) {
  const updated = getSquad().filter(item => item.entryId !== Number(entryId));
  localStorage.setItem(SQUAD_KEY, JSON.stringify(updated));
}

// Бүрэлдэхүүнийг бүхэлд нь цэвэрлэх
export function clearSquad() {
  localStorage.removeItem(SQUAD_KEY);
}