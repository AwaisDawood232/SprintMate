import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import { tooltipStyle, tick } from '../../utils/chart';

// Burndown chart: the dashed ideal line against the real remaining story points.
export default function BurndownChart({ data }) {
  if (!data?.length) return <p className="py-16 text-center text-sm text-muted">Start the sprint to see its burndown.</p>;

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="burnFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#388bff" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#388bff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => format(parseISO(d), 'MMM d')} tick={tick} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tick={tick} axisLine={false} tickLine={false} allowDecimals={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} labelFormatter={(d) => format(parseISO(d), 'EEE, MMM d')} />
          <Area type="monotone" dataKey="ideal" name="Ideal" stroke="#738496" strokeDasharray="5 5" fill="none" dot={false} />
          <Area type="stepAfter" dataKey="remaining" name="Remaining points" stroke="#388bff" strokeWidth={2.5} fill="url(#burnFill)" dot={{ r: 3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}


