# Campaign Attribution Engine

Tracks how visitors arrive and interact with General Assembly Hub campaigns.

## Captured Parameters

| Param          | Source                           |
| -------------- | -------------------------------- |
| `utm_source`   | URL query                        |
| `utm_medium`   | URL query                        |
| `utm_campaign` | URL query                        |
| `utm_content`  | URL query                        |
| `utm_term`     | URL query                        |
| `campaign_id`  | Internal campaign ID (URL query) |
| `qr_id`        | QR code identifier (URL query)   |

## Persistence

1. **HTTP-only cookie** — `gah_attr_session` (30-day expiry, `Secure` in production)
2. **Database session** — `attribution_sessions` table with full attribution payload
3. **Events** — `attribution_events` table for interaction tracking

First-touch attribution: UTM params are locked on first capture and not overwritten.

## Helper

### Server (RSC, Route Handlers)

```typescript
import { getCampaignAttribution } from "@/lib/attribution";

const attribution = await getCampaignAttribution();
```

### Client (React components)

```typescript
import { useCampaignAttribution } from "@/components/attribution";

const attribution = useCampaignAttribution();
```

## CTA Components

All CTAs should use attribution-aware components:

```tsx
import { CtaLink, CtaButton } from "@/components/attribution";

<CtaLink href="/register" trackAs="register_click">Register</CtaLink>
<CtaButton trackAs="notification_subscription">Notify Me</CtaButton>
```

These automatically:

- Append attribution params to URLs (`utm_*`, `campaign_id`, `qr_id`, `gah_sid`)
- Fire tracking events to the API

## Tracked Events

| Event                       | Trigger                                   |
| --------------------------- | ----------------------------------------- |
| `visit`                     | First page load per session               |
| `register_click`            | Register CTA clicked                      |
| `watch_click`               | Watch/overview CTA clicked                |
| `directions`                | Get Directions clicked                    |
| `whatsapp_share`            | WhatsApp share clicked                    |
| `native_share`              | Native share sheet used                   |
| `copy_link`                 | Copy link clicked                         |
| `notification_subscription` | Browser notification permission requested |

## API Endpoints

| Method | Path                                  | Description           |
| ------ | ------------------------------------- | --------------------- |
| `POST` | `/api/v1/attribution/sessions`        | Create/update session |
| `GET`  | `/api/v1/attribution/sessions/:token` | Get session           |
| `POST` | `/api/v1/attribution/events`          | Track event           |

## Next.js BFF Routes

| Method | Path                       | Description                 |
| ------ | -------------------------- | --------------------------- |
| `POST` | `/api/attribution/capture` | Capture params + set cookie |
| `GET`  | `/api/attribution/session` | Read current attribution    |
| `POST` | `/api/attribution/track`   | Track event via cookie      |

## Test URL

```
http://localhost:3000/?utm_source=instagram&utm_medium=social&utm_campaign=ga2026&campaign_id=internal-001&qr_id=qr-lagos-01
```
