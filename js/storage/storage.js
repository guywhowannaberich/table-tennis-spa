const PLAYERS_KEY = 'tt_custom_players_v6';
const SQUAD_KEY = 'tt_club_squad_v6';

let basePlayers = [];

export async function loadBasePlayers() {
  if (basePlayers.length > 0) return basePlayers;
  const response = await fetch('./js/data/players.json');
  if (!response.ok) {
    throw new Error('players.json файлыг уншиж чадсангүй');
  }
  basePlayers = await response.json();
  return basePlayers;
}

export function getAllPlayers() {
  const saved = JSON.parse(localStorage.getItem(PLAYERS_KEY) || '[]');
  return [...basePlayers, ...saved];
}

export function saveNewPlayer(newPlayer) {
  const saved = JSON.parse(localStorage.getItem(PLAYERS_KEY) || '[]');
  const all = getAllPlayers();
  const nextId = all.length > 0 ? Math.max(...all.map(p => p.id)) + 1 : 1;
  const playerItem = { id: nextId, ...newPlayer };
  saved.push(playerItem);
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(saved));
  return playerItem;
}

export function getSquad() {
  return JSON.parse(localStorage.getItem(SQUAD_KEY) || '[]');
}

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

export function removeFromSquad(entryId) {
  const updated = getSquad().filter(item => item.entryId !== Number(entryId));
  localStorage.setItem(SQUAD_KEY, JSON.stringify(updated));
}

export function clearSquad() {
  localStorage.removeItem(SQUAD_KEY);
}