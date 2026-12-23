import { getContent } from "@/lib/content";
import CopyEmail from "./CopyEmail";
import TrackedLink from "@/components/ui/TrackedLink";

/** "Find me around the internet." Links with no URL render as clearly not set, never as guesses. */
export default async function SocialLinks() {
  const { socialLinks, profile } = await getContent();
  return (
    <div className="links">
      {socialLinks
        .filter((l) => l.id !== "email")
        .map((l) =>
          l.url ? (
            <TrackedLink key={l.id} href={l.url} external event="social_click" props={{ network: l.id }} className="lk">
              <span>{l.label}</span>
              <span className="mono" style={{ fontSize: 13 }}>
                {l.display} &#8599;
              </span>
            </TrackedLink>
          ) : (
            <div key={l.id} className="lk">
              <span>{l.label}</span>
              <span className="ph">[not set yet]</span>
            </div>
          ),
        )}
      <div className="lk">
        <span>Email</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <TrackedLink href={`mailto:${profile.email}`} external event="contact_click" props={{ kind: "email" }} className="mono">
            {profile.email}
          </TrackedLink>
          <CopyEmail email={profile.email} />
        </span>
      </div>
    </div>
  );
}
