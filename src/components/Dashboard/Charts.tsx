import { Card, Box, Typography, Tooltip, CircularProgress } from '@mui/material';

type Stats = { name: string; total: number; passed: number; failed: number; inProgress?: number }[];

type Props = {
  squadStats: Stats;
  teamStats: Stats;
};

function statusColor(passRate: number) {
  if (passRate >= 70) return '#0ca30c';
  if (passRate >= 40) return '#fab219';
  return '#d03b3b';
}

function RingCard({ name, total, passed }: { name: string; total: number; passed: number }) {
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
  const color = statusColor(passRate);

  return (
    <Card sx={{ border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: 'none', p: 2, textAlign: 'center' }}>
      <Box sx={{ position: 'relative', display: 'inline-flex', mb: 1 }}>
        <CircularProgress variant="determinate" value={100} size={72} thickness={4} sx={{ color: '#f1f5f9' }} />
        <CircularProgress
          variant="determinate"
          value={passRate}
          size={72}
          thickness={4}
          sx={{ color, position: 'absolute', left: 0 }}
        />
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a'}}>{passRate}%</Typography>
        </Box>
      </Box>
      <Tooltip title={name}>
        <Typography
          sx={{
            fontSize: '0.8rem',
            fontWeight: 600,
            color: '#334155',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </Typography>
      </Tooltip>
      <Typography sx={{ fontSize: '0.7rem', color: '#94a3b8' }}>{total} total</Typography>
    </Card>
  );
}

function SummaryGrid({ title, data }: { title: string; data: Stats }) {
  // Render in the order provided by the caller. The Dashboard is the single source of truth for
  // ordering (Squad-wise by total, Team-wise by success %), so no re-sort happens here.
  const sorted = data;

  return (
    <Card sx={{ flex: 1, border: '1px solid #e2e8f0', borderLeft: '4px solid #14345c', borderRadius: '12px', boxShadow: 'none', p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a', mb: 2 }}>
        {title}
      </Typography>
      {sorted.length === 0 ? (
        <Typography variant="body2" sx={{ color: '#94a3b8' }}>No data available</Typography>
      ) : (
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              overflowX: 'auto',
              pb: 1,
              scrollSnapType: 'x proximity',
            }}
          >
            {sorted.map((s) => (
              <Box
                key={s.name}
                sx={{ flex: '0 0 calc((100% - 24px) / 3)', minWidth: 120, scrollSnapAlign: 'start' }}
              >
                <RingCard name={s.name} total={s.total} passed={s.passed || 0} />
              </Box>
            ))}
          </Box>
          {sorted.length > 3 && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 8,
                width: 32,
                background: 'linear-gradient(90deg, rgba(255,255,255,0), #fff)',
                pointerEvents: 'none',
              }}
            />
          )}
        </Box>
      )}
    </Card>
  );
}

export default function Charts({ squadStats, teamStats }: Props) {
  return (
    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
      <SummaryGrid title="Squad-wise Summary" data={squadStats} />
      <SummaryGrid title="Team-wise Summary" data={teamStats} />
    </Box>
  );
}
