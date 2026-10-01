import { redirect } from "next/navigation";

/** Legacy hand-off path — registration is handled on /register. */
export default function OfficialRegistrationLegacyPage() {
  redirect("/register");
}
