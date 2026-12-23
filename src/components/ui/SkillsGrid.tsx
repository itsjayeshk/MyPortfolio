import { getContent } from "@/lib/content";
import Chips from "./Chips";

export default async function SkillsGrid() {
  const { skills } = await getContent();
  return (
    <div className="skills">
      {skills.map((g) => (
        <div key={g.name} className="sk">
          <span className="lbl">{g.name}</span>
          <Chips items={g.items} />
        </div>
      ))}
    </div>
  );
}
