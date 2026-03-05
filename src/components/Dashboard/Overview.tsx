import { useState, useMemo } from 'react';
import { Card, CardContent, Box, Typography, Stack } from '@mui/material';

type GroupStat = { name: string; total: number; passed?: number; failed?: number };

type Props = {
  squadStats: GroupStat[];
  teamStats?: GroupStat[];
  testCaseSummary: any | Array<{ totalTestCases?: number; totalPassCount?: number; totalFailCount?: number; team?: string; squad?: string }>;
};

export default function Overview({ squadStats, teamStats, testCaseSummary }: Props) {
if (!squadStats || squadStats.length === 0) {
    return (
        <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
            <CardContent>
                <Typography variant="subtitle1" gutterBottom>Overview</Typography>
                <Typography variant="body2" color="text.secondary">No data available</Typography>
            </CardContent>
        </Card>
    );
    }
  // aggregate provided testCaseSummary(s)
  let total = 0;
  let passed = 0;
  let failed = 0;

  if (Array.isArray(testCaseSummary)) {
    testCaseSummary.forEach((s: any) => {
      total += Number(s.totalTestCases || 0);
      passed += Number(s.passedTestCases || s.totalPassCount || 0);
      failed += Number(s.failedTestCases || s.totalFailCount || 0);
    });
  } else if (testCaseSummary) {
    total = Number(testCaseSummary.totalTestCases || 0);
    passed = Number(testCaseSummary.passedTestCases || testCaseSummary.totalPassCount || 0);
    failed = Number(testCaseSummary.failedTestCases || testCaseSummary.totalFailCount || 0);
  } else {
    total = squadStats.reduce((s, x) => s + (x.total || 0), 0);
    passed = squadStats.reduce((s, x) => s + (x.passed || 0), 0);
    failed = squadStats.reduce((s, x) => s + (x.failed || 0), 0);
  }

  // hovered group state — when set, KPIs show group-specific numbers
  const [hovered, setHovered] = useState<GroupStat | null>(null);

  const shown = hovered || { name: 'All', total, passed, failed };
  console.log('Overview shown stats:', squadStats, teamStats, testCaseSummary, shown);
  const squadTotals = useMemo(() => squadStats.map(s => ({ name: s.name, total: s.total, passed: s.passed || 0, failed: s.failed || 0 })), [squadStats]);

  const maxSquad = Math.max(1, ...squadTotals.map(s => s.total));

  return (
    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
      <CardContent>
        <Typography variant="subtitle1" gutterBottom>Overview</Typography>
        <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
          <Card sx={{ flexBasis: { xs: '100%', sm: '32%' }, borderRadius: 1, p: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Total Tests{hovered ? ` — ${hovered.name}` : ''}</Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{shown.total}</Typography>
            </Box>
          </Card>

          <Card sx={{ flexBasis: { xs: '100%', sm: '32%' }, borderRadius: 1, p: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Passed{hovered ? ` — ${hovered.name}` : ''}</Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{shown.passed}</Typography>
            </Box>
          </Card>

          <Card sx={{ flexBasis: { xs: '100%', sm: '32%' }, borderRadius: 1, p: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Failed{hovered ? ` — ${hovered.name}` : ''}</Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{shown.failed}</Typography>
            </Box>
          </Card>
        </Stack>

        <Box sx={{ mt: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" gutterBottom>Totals by Squad</Typography>
              {squadTotals.slice(0, 8).map((s) => (
                <Box
                  key={s.name}
                  onMouseEnter={() => setHovered({ name: s.name, total: s.total, passed: s.passed, failed: s.failed })}
                  onMouseLeave={() => setHovered(null)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}
                >
                  <Box sx={{ width: 110, color: 'text.secondary', fontSize: 13 }}>{s.name}</Box>
                  <Box sx={{ flex: 1, background: '#f1f5f9', height: 10, borderRadius: 1, overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', background: '#c7d2fe', width: `${Math.min(100, Math.round((s.total / maxSquad) * 100))}%` }} />
                  </Box>
                  <Box sx={{ width: 56, textAlign: 'right', fontSize: 13 }}>{s.total}</Box>
                </Box>
              ))}
            </Box>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
