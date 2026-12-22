import images from "@/data/images.json";

export type Credit = { artist: string; license: string; page: string };
export type Place = { id: string; name: string; hi: string; city: string; src: string; credit: Credit };
export type Person = { id: string; name: string; party: string; role: string; src: string; credit: Credit };

export const PLACES = images.places as Place[];
export const PEOPLE = images.people as Person[];

export const place = (id: string) => PLACES.find((p) => p.id === id);
export const person = (id: string) => PEOPLE.find((p) => p.id === id);
export const peopleOf = (party: string) => PEOPLE.filter((p) => p.party === party);

/**
 * Where the face sits in each photo, for a round crop: x and y are percentages of the image, and
 * zoom enlarges photos where the person is small in the frame.
 */
export const FACE: Record<string, { x: number; y: number; zoom: number }> = {
  yogi: { x: 50, y: 30, zoom: 1.3 },
  modi: { x: 50, y: 28, zoom: 1.4 },
  keshav: { x: 48, y: 26, zoom: 1.6 },
  brajesh: { x: 50, y: 28, zoom: 1.5 },
  akhilesh: { x: 50, y: 22, zoom: 1.6 },
  mulayam: { x: 54, y: 36, zoom: 2 },
  dimple: { x: 50, y: 24, zoom: 1.6 },
  mayawati: { x: 52, y: 32, zoom: 1.7 },
  rahul: { x: 50, y: 26, zoom: 1.5 },
  priyanka: { x: 48, y: 26, zoom: 1.9 },
  ajayrai: { x: 42, y: 26, zoom: 1.7 },
  jayant: { x: 41, y: 21, zoom: 2.3 },
  anupriya: { x: 48, y: 24, zoom: 1.6 },
  rajbhar: { x: 50, y: 26, zoom: 1.7 },
  chandrashekhar: { x: 50, y: 28, zoom: 1.4 },
  kejriwal: { x: 80, y: 0, zoom: 1.15 },
  mann: { x: 0, y: 0, zoom: 1.20 },
  pargat: { x: 29, y: 10, zoom: 2.64 },
  channi: { x: 48, y: 1, zoom: 1.15 },
  sukhbir: { x: 47, y: 9, zoom: 1.22 },
  harsimrat: { x: 88, y: 0, zoom: 1.19 },
  ksdhillon: { x: 100, y: 0, zoom: 1.13 },
  dhami: { x: 32, y: 1, zoom: 1.05 },
  godiyal: { x: 62, y: 0, zoom: 1.48 },
  harishrawat: { x: 0, y: 1, zoom: 1.05 },
  ritukhanduri: { x: 100, y: 0, zoom: 1.05 },
  sawant: { x: 63, y: 0, zoom: 1.61 },
  sudin: { x: 0, y: 0, zoom: 1.05 },
  yuri: { x: 49, y: 0, zoom: 1.72 },
  sardesai: { x: 92, y: 56, zoom: 1.54 },
  viresh: { x: 55, y: 0, zoom: 1.39 },
  khemchand: { x: 46, y: 14, zoom: 1.05 },
  biren: { x: 40, y: 0, zoom: 1.13 },
  ibobi: { x: 67, y: 0, zoom: 1.49 },
  conrad: { x: 76, y: 21, zoom: 1.05 },
};
