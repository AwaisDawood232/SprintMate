import { projectColor } from '../../utils/project';

// Square colored icon showing the first letters of the project key.
export default function ProjectIcon({ project, size = 32 }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-md text-white font-bold shrink-0"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${projectColor(project?.key)}, ${projectColor(project?.key)}99)`, }}
    >
      {project?.key?.slice(0, 2)}
    </span>
  );
}

