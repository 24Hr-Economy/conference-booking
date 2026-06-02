// src/components/StatsChart.jsx
// ----------------------------------------------------------------------------
// Two small charts for the admin dashboard:
//   1. Bookings per week (bar chart) — last 6 weeks
//   2. Status breakdown (donut) — confirmed/pending/cancelled
// Built with Recharts to keep the bundle reasonable.
// ----------------------------------------------------------------------------
import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from 'recharts';
import { startOfWeek, format, addWeeks, parseISO, isWithinInterval, endOfWeek } from 'date-fns';

const STATUS_COLORS = {
  confirmed: '#6b8961', // sage
  pending:   '#b8924d', // brass
  cancelled: '#c97a5a', // rust
};

export default function StatsChart({ bookings }) {
  // Last 6 weeks of bookings, grouped by week start.
  const weekly = useMemo(() => {
    const buckets = [];
    const thisWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
    for (let i = 5; i >= 0; i -= 1) {
      const start = addWeeks(thisWeek, -i);
      const end = endOfWeek(start, { weekStartsOn: 1 });
      const count = bookings.filter((b) => {
        const d = parseISO(b.booking_date);
        return (
          b.status !== 'cancelled' &&
          isWithinInterval(d, { start, end })
        );
      }).length;
      buckets.push({
        week: format(start, 'MMM d'),
        bookings: count,
      });
    }
    return buckets;
  }, [bookings]);

  const statusBreakdown = useMemo(() => {
    const counts = { confirmed: 0, pending: 0, cancelled: 0 };
    bookings.forEach((b) => {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [bookings]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* Bookings per week */}
      <div className="card p-5 lg:col-span-2 dark:bg-ink-800 dark:border-ink-700">
        <h3 className="font-display text-base font-semibold text-ink-900 dark:text-cream-50 mb-1">
          Bookings per week
        </h3>
        <p className="text-xs text-ink-500 dark:text-ink-400 mb-4">
          Last 6 weeks (excluding cancelled)
        </p>
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer>
            <BarChart
              data={weekly}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e7e5" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 11, fill: '#7a7a73' }}
                axisLine={{ stroke: '#e7e7e5' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#7a7a73' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(201,169,106,0.08)' }}
                contentStyle={{
                  background: '#1a1a17',
                  border: '1px solid #2a2a26',
                  borderRadius: 8,
                  fontSize: 12,
                  color: '#faf8f1',
                }}
              />
              <Bar dataKey="bookings" fill="#b8924d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status breakdown */}
      <div className="card p-5 dark:bg-ink-800 dark:border-ink-700">
        <h3 className="font-display text-base font-semibold text-ink-900 dark:text-cream-50 mb-1">
          Status breakdown
        </h3>
        <p className="text-xs text-ink-500 dark:text-ink-400 mb-4">All bookings</p>
        {statusBreakdown.length === 0 ? (
          <p className="text-sm text-ink-400 text-center py-12">No data yet.</p>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {statusBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span className="text-xs capitalize text-ink-600 dark:text-ink-300">
                      {value}
                    </span>
                  )}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a17',
                    border: '1px solid #2a2a26',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#faf8f1',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
