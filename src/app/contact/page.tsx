import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import SocialLinks from "@/components/contact/SocialLinks";
import ContactForm from "@/components/contact/ContactForm";
import TrackedLink from "@/components/ui/TrackedLink";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Jayesh Khandelwal: email, social profiles and a contact form.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { profile } = await getContent();
  return (
    <div className="wrap">
      <PageHead label="Contact" title="CONTACT" lead="Recruiters, engineers and collaborators are welcome to get in touch." />
      <div className="cta" style={{ marginTop: 0, marginBottom: 48 }}>
        <TrackedLink className="btn solid" href={`mailto:${profile.email}`} external event="contact_click" props={{ kind: "email_button" }}>
          Email me
        </TrackedLink>
        <TrackedLink className="btn" href={profile.resumePath} download event="resume_download" props={{ from: "contact" }}>
          Download resume
        </TrackedLink>
      </div>

      <section className="sec">
        <span className="lbl">Send a message</span>
        <div style={{ marginTop: 24 }}>
          <ContactForm email={profile.email} />
        </div>
      </section>

      <section className="sec" style={{ paddingBottom: 72 }}>
        <h2 className="dm big" style={{ marginTop: 0 }}>FIND ME AROUND THE INTERNET.</h2>
        <SocialLinks />
      </section>
    </div>
  );
}
