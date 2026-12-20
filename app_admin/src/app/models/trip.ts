export interface Trip {
  code: string;
  name: string;
  length: string;
  start: string;
  resort: string;
  location?: string;
  itinerary?: { day: number; title: string; details: string }[];
  perPerson: string;
  image: string;
  description: string;
}
