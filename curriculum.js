import { WORLDS_1_TO_3 } from './worlds/world1to3';
import { WORLDS_4_TO_7 } from './worlds/world4to7';

export const WORLDS = [...WORLDS_1_TO_3, ...WORLDS_4_TO_7];

export const ALL_LESSONS = WORLDS.flatMap((world) =>
  world.lessons.map((lesson) => ({
    ...lesson,
    worldId: world.id,
    worldNumber: world.number,
    worldTitle: world.title,
    worldColor: world.color,
  }))
);

export const ALL_VOCAB = ALL_LESSONS.flatMap((lesson) =>
  lesson.items.map((item, idx) => ({
    id: `${lesson.id}-v${idx}`,
    ...item,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    worldId: lesson.worldId,
    worldNumber: lesson.worldNumber,
    worldTitle: lesson.worldTitle,
    topic: lesson.topic,
  }))
);

export function getWorldById(worldId) {
  return WORLDS.find((w) => w.id === worldId) || null;
}

export function getLessonById(worldId, lessonId) {
  const world = getWorldById(worldId);
  if (!world) return null;
  const lesson = world.lessons.find((l) => l.id === lessonId);
  return lesson ? { world, lesson } : null;
}

export function getWorldProgress(world, completedLessons = [], defeatedBosses = []) {
  const total = world.lessons.length;
  const done = world.lessons.filter((l) => completedLessons.includes(l.id)).length;
  const bossDone = defeatedBosses.includes(world.id);
  const percent = Math.round(((done + (bossDone ? 1 : 0)) / (total + 1)) * 100);
  return { total, done, bossDone, percent };
}

export function isWorldUnlocked(world, totalXP = 0, defeatedBosses = []) {
  if (world.number === 1) return true;
  const prevWorld = WORLDS.find((w) => w.number === world.number - 1);
  const prevBossDefeated = prevWorld ? defeatedBosses.includes(prevWorld.id) : true;
  return prevBossDefeated && totalXP >= world.requiredXP;
}

export function getNextRecommendedLesson(completedLessons = [], totalXP = 0, defeatedBosses = []) {
  for (const world of WORLDS) {
    if (!isWorldUnlocked(world, totalXP, defeatedBosses)) continue;
    const nextLesson = world.lessons.find((l) => !completedLessons.includes(l.id));
    if (nextLesson) {
      return { world, lesson: nextLesson, type: 'lesson' };
    }
    if (!defeatedBosses.includes(world.id)) {
      return { world, lesson: null, type: 'boss' };
    }
  }
  const firstWorld = WORLDS[0];
  return { world: firstWorld, lesson: firstWorld.lessons[0], type: 'review' };
}

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
