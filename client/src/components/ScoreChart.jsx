import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="max-w-[210px] rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-bold text-stone-900">{item.title}</p>
      <p className="text-stone-500">
        {item.subject} · {item.date}
      </p>
      <p className="mt-1 font-bold text-teal-700">
        {item.score}/{item.maxScore} ({item.percentage}%)
      </p>
    </div>
  );
}

export default function ScoreChart({ scores }) {
  if (!scores || scores.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 text-center text-sm text-stone-500">
        Test scores will appear here once the tutor records them.
      </div>
    );
  }

  const chartData = scores.map((s) => ({
    ...s,
    shortLabel: s.date ? s.date.slice(5) : s.title,
  }));

  return (
    <div className="h-52 w-full sm:h-60">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0f766e" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis
            dataKey="shortLabel"
            interval="preserveStartEnd"
            minTickGap={18}
            tick={{ fontSize: 11, fill: '#78716c' }}
            tickLine={false}
            axisLine={{ stroke: '#d6d3d1' }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: '#78716c' }}
            tickLine={false}
            axisLine={false}
            unit="%"
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="percentage"
            stroke="#0f766e"
            strokeWidth={2.5}
            fill="url(#scoreFill)"
            dot={{ r: 4, fill: '#0f766e', strokeWidth: 2, stroke: '#ffffff' }}
            activeDot={{ r: 6, fill: '#115e59' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
