import { z } from "zod";

const eventStates = ["PRE_LAUNCH", "CAMPAIGN", "COUNTDOWN", "LIVE_EVENT", "POST_EVENT"] as const;

export const updateEventSchema = z
  .object({
    eventState: z.enum(eventStates).optional(),
    theme: z.string().min(1).max(200).optional(),
    title: z.string().min(1).max(200).optional(),
    tagline: z.string().max(200).optional().nullable(),
    scripture: z.string().max(200).optional().nullable(),
    registerUrl: z.string().max(2048).optional().nullable(),
    registrationMode: z.enum(["HUB", "EXTERNAL"]).optional(),
    registrationActive: z.boolean().optional(),
    registrationProvider: z.string().max(200).optional().nullable(),
    registrationTrackingEnabled: z.boolean().optional(),
    registrationSuccessRedirectUrl: z.string().max(2048).optional().nullable(),
    registrationFormConfig: z
      .object({
        emailEnabled: z.boolean(),
        emailRequired: z.boolean(),
        cityStateEnabled: z.boolean(),
        cityStateRequired: z.boolean(),
        selfReportedSourceEnabled: z.boolean(),
      })
      .optional()
      .nullable(),
    watchUrl: z.string().max(2048).optional().nullable(),
    streamUrl: z.string().max(2048).optional().nullable(),
    watchTitle: z.string().max(200).optional().nullable(),
    watchDescription: z.string().max(5000).optional().nullable(),
    whyTitle: z.string().max(200).optional().nullable(),
    whyBody: z
      .object({
        paragraphs: z.array(z.string().max(2000)).max(20),
      })
      .optional()
      .nullable(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export type UpdateEventDto = z.infer<typeof updateEventSchema>;
