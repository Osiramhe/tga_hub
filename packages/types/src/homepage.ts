import type { ApiResponse } from "./common";

export interface ProgrammeItemDto {
  id: string;
  startTime: string;
  endTime: string | null;
  title: string;
  description: string | null;
  speaker: string | null;
}

export interface GuestDto {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
}

export interface FaqDto {
  id: string;
  question: string;
  answer: string;
}

export interface HomepageEventDto {
  slug: string;
  theme: string;
  title: string;
  subtitle: string | null;
  startsAt: string;
  endsAt: string | null;
  venue: {
    name: string;
    address: string;
    city: string;
    country: string;
    latitude: number | null;
    longitude: number | null;
    mapEmbedUrl: string | null;
    directionsUrl: string | null;
  };
  featuredGuest: {
    name: string;
    title: string | null;
    bio: string | null;
    imageUrl: string | null;
  };
  registerUrl: string | null;
  heroImageUrl: string | null;
  programme: ProgrammeItemDto[];
  guests: GuestDto[];
  faqs: FaqDto[];
}

export type HomepageApiResponse = ApiResponse<HomepageEventDto>;
