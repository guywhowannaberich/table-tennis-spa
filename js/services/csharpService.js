// C# Лаб 6-ын өгөгдөл (js/data/csharp-lab6.json) болон "туршсан" тэмдэглэгээ (LocalStorage)
const DONE_KEY = 'csharp_lab6_done';

let lab = null;

export async function loadCsharpLab() {
  if (lab) return lab;
  const response = await fetch('./js/data/csharp-lab6.json');
  if (!response.ok) {
    throw new Error('csharp-lab6.json файлыг уншиж чадсангүй');
  }
  lab = await response.json();
  return lab;
}

export function getCsharpLab() {
  return lab;
}

export function getTopic(id) {
  return lab?.topics.find(t => t.id === id) || null;
}

export function getAllExamples() {
  return lab ? lab.topics.flatMap(t => t.examples.map(e => ({ ...e, topicId: t.id, topicShort: t.short }))) : [];
}

export function getDoneList() {
  return JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
}

export function toggleDone(no) {
  const done = new Set(getDoneList());
  done.has(no) ? done.delete(no) : done.add(no);
  localStorage.setItem(DONE_KEY, JSON.stringify([...done]));
  return done.has(no);
}
