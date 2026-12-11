
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const COLORS = ['#8993a5', '#5b5ce2', '#d98b20', '#239b70', '#e5484d'];

export default function Analytics({ stats }) {
  if (!stats) return null;

  const data = [
    { name: 'Wishlist', value: stats.wishlist || 0 },
    { name: 'Applied', value: stats.applied || 0 },
    { name: 'Interview', value: stats.interview || 0 },
    { name: 'Offer', value: stats.offer || 0 },
    { name: 'Rejected', value: stats.rejected || 0 },
  ];

  const hasApplications = data.some((item) => item.value > 0);

  return (
    <section className="analytics-section">
      <div className="analytics-heading">
        <div>
          <h2>Application Analytics</h2>
          <p className="muted">Understand your job search progress.</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card analytics-card">
          <h3>Status Distribution</h3>
          {hasApplications ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {data.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="empty">Add applications to see your chart.</p>
          )}
        </div>

        <div className="card analytics-card">
          <h3>Application Pipeline</h3>
          {hasApplications ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="Applications" radius={[6, 6, 0, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="empty">Add applications to see your chart.</p>
          )}
        </div>
      </div>
    </section>
  );
}
