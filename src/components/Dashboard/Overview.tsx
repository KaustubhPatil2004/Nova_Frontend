import { useState, useMemo } from 'react';
import { Card, CardContent, Box, Typography, Stack } from '@mui/material';

type GroupStat = { name: string; total: number; passed?: number; failed?: number };

type Props = {
  squadStats: GroupStat[];
  teamStats?: GroupStat[];
  testCaseSummary: any | Array<{ totalTestCases?: number; totalPassCount?: number; totalFailCount?: number; team?: string; squad?: string }>;
};

export default function Overview({ squadStats, teamStats, testCaseSummary }: Props) {
  // FIX: React hooks moved to the top before conditional returns
  const [hovered, setHovered] = useState<GroupStat | null>(null);
  
  const squadTotals = useMemo(() => {
    if (!squadStats) return [];
    return squadStats.map(s => ({ name: s.name, total: s.total, passed: s.passed || 0, failed: s.failed || 0 }));
  }, [squadStats]);

  // Early layout fallback condition logic
  if (!squadStats || squadStats.length === 0) {
    return (
      <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: 'none', backgroundColor: '#fff', p: 3 }}>
        <Typography variant="body2" sx={{ color: '#64748b', fontWeight: 500 }}>No tracking data found</Typography>
      </Card>
    );
  }

  const maxSquad = Math.max(1, ...squadTotals.map(s => s.total));
  const shown = hovered || { name: 'All', total: 0, passed: 0, failed: 0 };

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

  if (!hovered) {
    shown.total = total;
    shown.passed = passed;
    shown.failed = failed;
  }

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mb: 4 }}>
        <Card sx={{ flex: 1, border: '1px solid #e2e8f0', borderLeft: '4px solid #2563eb', borderRadius: '12px', boxShadow: 'none', backgroundColor: '#fff', p: 2.5 }}>
          <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Total Tests{hovered ? ` — ${hovered.name}` : ''}
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f172a', mt: 0.5 }}>{shown.total}</Typography>
        </Card>

        <Card sx={{ flex: 1, border: '1px solid #e2e8f0', borderLeft: '4px solid #10b981', borderRadius: '12px', boxShadow: 'none', backgroundColor: '#fff', p: 2.5 }}>
          <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Passed Tests{hovered ? ` — ${hovered.name}` : ''}
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f172a', mt: 0.5 }}>{shown.passed}</Typography>
        </Card>

        <Card sx={{ flex: 1, border: '1px solid #e2e8f0', borderLeft: '4px solid #ef4444', borderRadius: '12px', boxShadow: 'none', backgroundColor: '#fff', p: 2.5 }}>
          <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Failed Tests{hovered ? ` — ${hovered.name}` : ''}
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f172a', mt: 0.5 }}>{shown.failed}</Typography>
        </Card>
      </Stack>

      <Card sx={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: 'none', backgroundColor: '#fff', maxWidth: '700px' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a', mb: 2.5, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Totals by Squad Distribution
          </Typography>
          
          <Box>
            {squadTotals.slice(0, 8).map((s) => (
              <Box
                key={s.name}
                onMouseEnter={() => setHovered({ name: s.name, total: s.total, passed: s.passed, failed: s.failed })}
                onMouseLeave={() => setHovered(null)}
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2, 
                  mb: 1.5,
                  p: '6px 10px',
                  borderRadius: '8px',
                  transition: 'background-color 0.15s ease',
                  '&:hover': { backgroundColor: '#f8fafc' }
                }}
              >
                <Box sx={{ width: 110, color: '#475569', fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.name}
                </Box>
                <Box sx={{ flex: 1, background: '#f1f5f9', height: 8, borderRadius: '4px', overflow: 'hidden' }}>
                  <Box sx={{ height: '100%', background: '#2563eb', borderRadius: '4px', width: `${Math.min(100, Math.round((s.total / maxSquad) * 100))}%`, transition: 'width 0.3s ease' }} />
                </Box>
                <Box sx={{ width: 45, textAlign: 'right', fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                  {s.total}
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}