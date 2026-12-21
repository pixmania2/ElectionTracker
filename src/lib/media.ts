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
};
