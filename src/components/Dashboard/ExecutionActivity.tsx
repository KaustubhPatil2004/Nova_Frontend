import { useEffect, useMemo, useState } from 'react';
import { Card, Box, Typography } from '@mui/material';
import { PlayArrow } from '@mui/icons-material';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { getExecutedTestCases } from '@/api/testCase.api';
import { ExecutedTestCases } from '@/types/testCase.types';

const DAY_MS = 24 * 60 * 60 * 1000;

function relativeTime(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ExecutionActivity() {
  const [executions, setExecutions] = useState<ExecutedTestCases[]>([]);

  useEffect(() => {
    const fetchExecutions = async () => {
      const response = await getExecutedTestCases();
      if (response.status === 200 || response.status === 304) {
        setExecutions(response.data);
      }
    };
    fetchExecutions();
  }, []);

  const trendData = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const date = new Date(Date.now() - (6 - i) * DAY_MS);
      return {
        key: date.toDateString(),
        day: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        passed: 0,
        failed: 0,
      };
    });

    executions.forEach((exec) => {
      const bucket = days.find((d) => d.key === new Date(exec.lastExecutionDate).toDateString());
      if (!bucket) return;
      if (exec.lastExecutionStatus?.toUpperCase() === 'PASSED') bucket.passed += 1;
      else if (exec.lastExecutionStatus?.toUpperCase() === 'FAILED') bucket.failed += 1;
    });

    return days;
  }, [executions]);

  const recent = useMemo(
    () =>
      [...executions]
        .sort((a, b) => new Date(b.lastExecutionDate).getTime() - new Date(a.lastExecutionDate).getTime())
        .slice(0, 5),
    [executions]
  );

  return (
    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
      <Card sx={{ flex: 1.4, border: '1px solid #e2e8f0', borderLeft: '4px solid #14345c', borderRadius: '12px', boxShadow: 'none', p: 2.5 }}>
        <Typography sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>
          Execution Trend (Last 7 Days)
        </Typography>
        <Typography sx={{ color: '#94a3b8', fontSize: '0.7rem', mb: 1.5 }}>
          Based on each work flow's most recent run
        </Typography>
        <Box sx={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="passedFillReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ca30c" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#0ca30c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} width={28} allowDecimals={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
              <Area type="monotone" dataKey="passed" name="Passed" stroke="#0ca30c" fill="url(#passedFillReal)" strokeWidth={2} />
              <Area type="monotone" dataKey="failed" name="Failed" stroke="#d03b3b" fillOpacity={0} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </Card>

      <Card sx={{ flex: 1, border: '1px solid #e2e8f0', borderLeft: '4px solid #14345c', borderRadius: '12px', boxShadow: 'none', p: 2.5 }}>
        <Typography sx={{ fontWeight: 700, color: '#0f172a', mb: 1.5, fontSize: '0.9rem' }}>
          Recent Executions
        </Typography>
        {recent.length === 0 ? (
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>No executions yet</Typography>
        ) : (
          recent.map((run) => (
            <Box
              key={run.testId}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid #f1f5f9' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                <PlayArrow sx={{ fontSize: 14, color: '#94a3b8' }} />
                <Typography sx={{ fontSize: '0.8rem', color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {run.testCaseName}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                <Typography
                  sx={{ fontSize: '0.75rem', fontWeight: 600, color: run.lastExecutionStatus?.toUpperCase() === 'PASSED' ? '#0ca30c' : '#d03b3b' }}
                >
                  {run.lastExecutionStatus}
                </Typography>
                <Typography sx={{ fontSize: '0.7rem', color: '#94a3b8' }}>{relativeTime(run.lastExecutionDate)}</Typography>
              </Box>
            </Box>
          ))
        )}
      </Card>
    </Box>
  );
}
