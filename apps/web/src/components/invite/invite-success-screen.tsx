"use client";

import type { InviteRecord } from "@gah/types";
import { motion } from "framer-motion";

import { MaterialIcon } from "@/components/stitch/icon";

import { ConfettiBurst } from "./confetti";
import { InviteShareActions } from "./invite-share-actions";

interface InviteSuccessScreenProps {
  invite: InviteRecord;
  shareTitle: string;
  shareText: string;
  tagline: string;
  scripture: string;
}

export function InviteSuccessScreen({
  invite,
  shareTitle,
  shareText,
  tagline,
  scripture,
}: InviteSuccessScreenProps) {
  return (
    <>
      <ConfettiBurst active />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto w-full max-w-3xl"
      >
        <div className="from-primary/20 via-primary-fixed/10 to-tertiary/20 pointer-events-none absolute -inset-1 rounded-3xl bg-gradient-to-r blur-xl" />

        <div className="bg-surface-container-low relative overflow-hidden rounded-3xl p-8 shadow-2xl sm:p-10">
          <div className="from-primary via-primary-fixed to-primary-container absolute inset-x-0 top-0 h-1.5 w-full bg-gradient-to-r" />

          <div className="flex flex-col items-center pt-4 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 18 }}
              className="bg-primary/15 mb-5 flex h-16 w-16 items-center justify-center rounded-full"
            >
              <MaterialIcon name="celebration" className="text-primary text-4xl" filled />
            </motion.div>

            <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
              Invitation Generated
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-3 mt-2">
              Your Personal Invite Link is Ready
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-lg leading-relaxed">
              Share this sacred invitation. Every person who joins through your link is tracked to
              your delegate pass.
            </p>
          </div>

          <div className="bg-surface-container-lowest mt-8 rounded-2xl p-5 shadow-inner">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <MaterialIcon name="workspace_premium" className="text-primary shrink-0" />
                <span className="font-label-caps text-label-caps text-on-surface truncate font-bold uppercase tracking-wider">
                  Official Pass
                </span>
              </div>
              <span className="font-code-sm text-code-sm text-primary shrink-0 font-bold">
                #{invite.inviteId}
              </span>
            </div>

            <div className="mb-4">
              <span className="font-label-caps text-label-caps text-outline block uppercase tracking-wider">
                Convocation Theme
              </span>
              <p className="font-headline-sm text-headline-sm text-primary mt-1 font-bold">
                {tagline}
              </p>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{scripture}</span>
            </div>

            <div className="bg-surface-container break-all rounded-xl p-3 text-left">
              <span className="font-code-sm text-code-sm text-outline mb-1 block uppercase tracking-wider">
                Personal Invite URL
              </span>
              <p className="font-body-sm text-body-sm text-on-surface">{invite.inviteUrl}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Referrer", value: invite.referrerId.slice(0, 12) + "…" },
                { label: "Campaign", value: invite.campaign },
                { label: "Source", value: invite.source },
                { label: "Invite ID", value: invite.inviteId },
              ].map((item) => (
                <div key={item.label} className="bg-surface-container-high rounded-lg p-2.5">
                  <span className="font-label-caps text-label-caps text-outline block uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className="font-code-sm text-code-sm text-on-surface block truncate">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <p className="font-label-caps text-label-caps text-primary mb-4 text-center uppercase tracking-wider">
              Spread the Convocation
            </p>
            <InviteShareActions
              invite={invite}
              shareTitle={shareTitle}
              shareText={shareText}
              layout="stack"
            />
          </div>
        </div>
      </motion.div>
    </>
  );
}
