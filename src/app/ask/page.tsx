import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import ChatPanel from "@/components/chatbot/ChatPanel";

export const metadata: Metadata = {
  title: "Ask KERNEL",
  description: "KERNEL is Jayesh Khandelwal's personal AI assistant. Ask about his background, projects, skills and experience.",
  alternates: { canonical: "/ask" },
};

export default function AskPage() {
  return (
    <div className="wrap">
      <PageHead
        label="Kernel"
        title="KERNEL"
        lead="Jayesh's personal AI assistant. It only answers from his public information and says when it cannot confirm something."
      />
      <div style={{ paddingBottom: 72 }}>
        <ChatPanel />
        <p className="ph" style={{ marginTop: 16 }}>
          Shortcut: Alt + K from any page. Conversations are not stored; they last until you reset or leave.
        </p>
      </div>
    </div>
  );
}
