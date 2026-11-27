import { skills } from "@/data/skills";
import Chips from "./Chips";

export default function SkillsGrid() {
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
