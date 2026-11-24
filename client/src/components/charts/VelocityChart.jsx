import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';
import { tooltipStyle, tick } from '../../utils/chart';

// Velocity chart: committed against completed story points for each finished sprint.
export default function VelocityChart({ sprints }) {
  if (!sprints.length) return <p className="py-16 text-center text-sm text-muted">Complete a sprint to see your team's velocity.</p>;

  const data = sprints.map((s) => ({ name: s.name, Committed: s.committedPoints, Completed: s.completedPoints }));

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="name" tickFormatter={(v) => (v.length > 10 ? `${v.slice(0, 9)}…` : v)} tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} allowDecimals={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Committed" fill="#738496" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Completed" fill="#22a06b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

