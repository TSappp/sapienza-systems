import { relay } from "@/lib/council/relay";
export const maxDuration = 120;
export async function POST(req: Request) {
  return relay(req, "/guest");
}
