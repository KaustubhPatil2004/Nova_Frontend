import { Card, Box, Typography } from '@mui/material';
import { DescriptionOutlined, VerifiedUserOutlined, PlayCircleOutline, ErrorOutline } from '@mui/icons-material';

type TestCaseSummaryItem = {
  totalTestCases?: number;
  inProgressTestCases?: number;
  passedTestCases?: number;
  failedTestCases?: number;
};

type Props = {
  testCaseSummary: TestCaseSummaryItem[] | TestCaseSummaryItem;
};

const tileMeta = [
  { key: 'total', label: 'Total Work Flows', icon: <DescriptionOutlined sx={{ fontSize: 20 }} />, color: '#005DAC' },
  { key: 'passRate', label: 'Pass Rate', icon: <VerifiedUserOutlined sx={{ fontSize: 20 }} />, color: '#0ca30c' },
  { key: 'inProgress', label: 'In Progress', icon: <PlayCircleOutline sx={{ fontSize: 20 }} />, color: '#fab219' },
  { key: 'failed', label: 'Failed', icon: <ErrorOutline sx={{ fontSize: 20 }} />, color: '#d03b3b' },
] as const;

export default function Overview({ testCaseSummary }: Props) {
  const rows = Array.isArray(testCaseSummary) ? testCaseSummary : [testCaseSummary];

  const total = rows.reduce((sum, s) => sum + Number(s.totalTestCases || 0), 0);
  const passed = rows.reduce((sum, s) => sum + Number(s.passedTestCases || 0), 0);
  const failed = rows.reduce((sum, s) => sum + Number(s.failedTestCases || 0), 0);
  const inProgress = rows.reduce((sum, s) => sum + Number(s.inProgressTestCases || 0), 0);
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

  const values: Record<(typeof tileMeta)[number]['key'], string> = {
    total: String(total),
    passRate: `${passRate}%`,
    inProgress: String(inProgress),
    failed: String(failed),
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
      {tileMeta.map((tile) => (
        <Card key={tile.key} sx={{ border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: 'none', p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {tile.label}
            </Typography>
            <Box sx={{ color: tile.color, backgroundColor: `${tile.color}1a`, borderRadius: '8px', p: 0.75, display: 'flex' }}>
              {tile.icon}
            </Box>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0f172a' }}>
            {values[tile.key]}
          </Typography>
        </Card>
      ))}
    </Box>
  );
}
