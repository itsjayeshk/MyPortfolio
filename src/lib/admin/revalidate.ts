import { revalidatePath, revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";

/** Called after every admin save so the public site shows the change straight away. */
export function revalidateSite() {
  revalidateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}
