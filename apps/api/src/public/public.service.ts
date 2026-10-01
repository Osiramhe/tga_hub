import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { CampaignConfig, HomepageEventDto } from "@gah/types";

import { PrismaService } from "../prisma/prisma.service";

import { mapEventToCampaignConfig } from "./map-campaign-config";

@Injectable()
export class PublicService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async getCampaign(slug: string): Promise<CampaignConfig> {
    const event = await this.prisma.event.findFirst({
      where: { slug, isPublished: true },
      include: {
        guests: {
          where: { visibility: "PUBLISHED" },
          orderBy: { sortOrder: "asc" },
        },
        programmeItems: {
          where: { visibility: "PUBLISHED", status: { not: "CANCELLED" } },
          orderBy: { sortOrder: "asc" },
        },
        faqs: {
          where: { visibility: "PUBLISHED" },
          orderBy: { sortOrder: "asc" },
        },
        liveUpdates: {
          where: {
            status: "PUBLISHED",
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
          orderBy: [{ priority: "desc" }, { publishedAt: "desc" }],
        },
        logistics: true,
      },
    });

    if (!event) {
      throw new NotFoundException(`Campaign "${slug}" not found`);
    }

    return mapEventToCampaignConfig(event);
  }

  async getHomepage(slug: string): Promise<HomepageEventDto> {
    const event = await this.prisma.event.findFirst({
      where: { slug, isPublished: true },
      include: {
        programmeItems: {
          where: { visibility: "PUBLISHED", status: { not: "CANCELLED" } },
          orderBy: { sortOrder: "asc" },
        },
        guests: { where: { visibility: "PUBLISHED" }, orderBy: { sortOrder: "asc" } },
        faqs: { where: { visibility: "PUBLISHED" }, orderBy: { sortOrder: "asc" } },
      },
    });

    if (!event) {
      throw new NotFoundException(`Event "${slug}" not found`);
    }

    return {
      slug: event.slug,
      theme: event.theme,
      title: event.title,
      subtitle: event.subtitle,
      startsAt: event.startsAt.toISOString(),
      endsAt: event.endsAt?.toISOString() ?? null,
      venue: {
        name: event.venueName,
        address: event.venueAddress,
        city: event.venueCity,
        country: event.venueCountry,
        latitude: event.latitude,
        longitude: event.longitude,
        mapEmbedUrl: event.mapEmbedUrl,
        directionsUrl: event.directionsUrl,
      },
      featuredGuest: {
        name: event.featuredGuestName,
        title: event.featuredGuestTitle,
        bio: event.featuredGuestBio,
        imageUrl: event.featuredGuestImage,
      },
      registerUrl: event.registerUrl,
      heroImageUrl: event.heroImageUrl,
      programme: event.programmeItems.map((item) => ({
        id: item.id,
        startTime: item.startTime.toISOString(),
        endTime: item.endTime?.toISOString() ?? null,
        title: item.title,
        description: item.description,
        speaker: item.speaker,
      })),
      guests: event.guests.map((guest) => ({
        id: guest.id,
        name: guest.name,
        title: guest.title,
        bio: guest.bio,
        imageUrl: guest.imageUrl,
        isFeatured: guest.isFeatured,
      })),
      faqs: event.faqs.map((faq) => ({
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
      })),
    };
  }
}
