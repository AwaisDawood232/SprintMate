import { projectColor } from '../../utils/project';

// Square colored icon showing the first letters of the project key.
export default function ProjectIcon({ project, size = 32 }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-md text-white font-bold shrink-0"
      style={{ width: size, height: size, background: projectColor(project?.key), fontSize: size / 2.8 }}
    >
      {project?.key?.slice(0, 2)}
    </span>
  );
}

