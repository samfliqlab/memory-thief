const BASE = import.meta.env.BASE_URL;
export const mediaUrl = (code: string) => `${BASE}media/${code}.webp`;
export const videoUrl = (name: string) => `${BASE}video/${name}.mp4`;
export const posterUrl = (name: string) => `${BASE}video/${name}.jpg`;
export const audioUrl = (name: string) => `${BASE}audio/${name}.mp3`;
export const avatarUrl = (path?: string) => (path ? `${BASE}media/${path}` : undefined);
