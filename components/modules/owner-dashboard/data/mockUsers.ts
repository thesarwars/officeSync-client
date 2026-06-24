import { OwnerUser, UserStatus } from "../types";
import { ownerPlans } from "./mockPlans";

const PLAN_BY_ID = Object.fromEntries(ownerPlans.map((p) => [p.id, p]));

/** A plan is "free" only when its badge tone is free; everything else is paid. */
const statusForPlan = (planId: string): UserStatus =>
  PLAN_BY_ID[planId]?.badgeTone === "free" ? "free" : "paid";

interface Seed {
  name: string;
  email: string;
  workspace: string;
  planId: string;
  joinedAt: string;
}

const SEEDS: Seed[] = [
  { name: "Arfaz Ahamed", email: "arfaz@eleganttechbd.com", workspace: "Elegant IT Limited", planId: "growth", joinedAt: "2025-01-12" },
  { name: "Sophia Carter", email: "sophia.carter@brightlabs.io", workspace: "Bright Labs", planId: "enterprise", joinedAt: "2025-02-03" },
  { name: "Liam Walker", email: "liam.walker@nimbus.co", workspace: "Nimbus Co", planId: "starter", joinedAt: "2025-02-18" },
  { name: "Olivia Bennett", email: "olivia@pixelforge.design", workspace: "PixelForge", planId: "growth", joinedAt: "2025-03-01" },
  { name: "Noah Mitchell", email: "noah.m@stackwave.dev", workspace: "StackWave", planId: "starter", joinedAt: "2025-03-09" },
  { name: "Emma Thompson", email: "emma.t@orbithq.com", workspace: "Orbit HQ", planId: "enterprise", joinedAt: "2025-03-22" },
  { name: "James Rivera", email: "james.rivera@quanta.ai", workspace: "Quanta AI", planId: "growth", joinedAt: "2025-04-04" },
  { name: "Ava Cooper", email: "ava@meadowsoft.com", workspace: "MeadowSoft", planId: "starter", joinedAt: "2025-04-15" },
  { name: "William Reed", email: "will.reed@hexapod.io", workspace: "Hexapod", planId: "growth", joinedAt: "2025-04-27" },
  { name: "Isabella Gray", email: "bella.gray@lumenly.com", workspace: "Lumenly", planId: "starter", joinedAt: "2025-05-02" },
  { name: "Benjamin Foster", email: "ben.foster@coreloop.dev", workspace: "CoreLoop", planId: "enterprise", joinedAt: "2025-05-11" },
  { name: "Mia Sanders", email: "mia.s@driftbox.app", workspace: "DriftBox", planId: "growth", joinedAt: "2025-05-19" },
  { name: "Lucas Bryant", email: "lucas@northpeak.co", workspace: "NorthPeak", planId: "starter", joinedAt: "2025-05-28" },
  { name: "Charlotte Hughes", email: "charlotte@vela.studio", workspace: "Vela Studio", planId: "growth", joinedAt: "2025-06-01" },
  { name: "Henry Coleman", email: "henry.c@tideworks.io", workspace: "TideWorks", planId: "starter", joinedAt: "2025-06-07" },
  { name: "Amelia Patel", email: "amelia.patel@zephyr.com", workspace: "Zephyr", planId: "enterprise", joinedAt: "2025-06-14" },
  { name: "Alexander Diaz", email: "alex.diaz@bramble.co", workspace: "Bramble", planId: "growth", joinedAt: "2025-06-21" },
  { name: "Harper Ross", email: "harper@solstice.app", workspace: "Solstice", planId: "starter", joinedAt: "2025-07-02" },
  { name: "Daniel Ward", email: "daniel.ward@kettle.io", workspace: "Kettle", planId: "growth", joinedAt: "2025-07-10" },
  { name: "Evelyn Morgan", email: "evelyn@nestoria.com", workspace: "Nestoria", planId: "starter", joinedAt: "2025-07-18" },
  { name: "Matthew Brooks", email: "matt.brooks@plexus.dev", workspace: "Plexus", planId: "enterprise", joinedAt: "2025-07-25" },
  { name: "Abigail Price", email: "abigail.p@fernway.com", workspace: "Fernway", planId: "growth", joinedAt: "2025-08-03" },
  { name: "Joseph Long", email: "joseph.long@arclight.io", workspace: "Arclight", planId: "starter", joinedAt: "2025-08-12" },
  { name: "Emily Hayes", email: "emily.hayes@verdant.co", workspace: "Verdant", planId: "growth", joinedAt: "2025-08-20" },
  { name: "David Russell", email: "david.r@cobalt.app", workspace: "Cobalt", planId: "starter", joinedAt: "2025-08-29" },
  { name: "Elizabeth Cox", email: "liz.cox@harborline.com", workspace: "HarborLine", planId: "enterprise", joinedAt: "2025-09-05" },
  { name: "Samuel Perry", email: "sam.perry@junebug.io", workspace: "Junebug", planId: "growth", joinedAt: "2025-09-13" },
  { name: "Sofia Powell", email: "sofia.powell@mistral.co", workspace: "Mistral", planId: "starter", joinedAt: "2025-09-21" },
  { name: "Jackson Barnes", email: "jackson@auroraworks.com", workspace: "AuroraWorks", planId: "growth", joinedAt: "2025-09-30" },
  { name: "Grace Simmons", email: "grace.s@tinderbox.app", workspace: "Tinderbox", planId: "starter", joinedAt: "2025-10-06" },
  { name: "Sebastian Ford", email: "seb.ford@latitude.io", workspace: "Latitude", planId: "enterprise", joinedAt: "2025-10-15" },
  { name: "Chloe Bell", email: "chloe.bell@willowpine.com", workspace: "WillowPine", planId: "growth", joinedAt: "2025-10-23" },
  { name: "Owen Griffin", email: "owen.g@beacondrop.co", workspace: "BeaconDrop", planId: "starter", joinedAt: "2025-11-02" },
  { name: "Victoria Stone", email: "victoria@quillstack.com", workspace: "QuillStack", planId: "growth", joinedAt: "2025-11-11" },
];

export const mockUsers: OwnerUser[] = SEEDS.map((seed, index) => ({
  id: `usr-${String(index + 1).padStart(3, "0")}`,
  name: seed.name,
  email: seed.email,
  workspace: seed.workspace,
  planId: seed.planId,
  planName: PLAN_BY_ID[seed.planId]?.name ?? seed.planId,
  status: statusForPlan(seed.planId),
  joinedAt: seed.joinedAt,
}));
