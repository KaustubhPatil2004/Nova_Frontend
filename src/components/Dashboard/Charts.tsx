import { Card, CardContent, Typography, Box } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';

type Stats = { name: string; total: number; passed: number; failed: number }[];

type Props = {
  squadStats: Stats;
  teamStats: Stats;
  isSm: boolean;
};

export default function Charts({ squadStats, teamStats, isSm }: Props) {
    console.log('Rendering Charts with squadStats:', squadStats, 'and teamStats:', teamStats);
  return (
    <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', md: 'row' } }}>
      <Card sx={{ flex: 1 }}>
        <CardContent>
          <Typography variant="subtitle2" gutterBottom>Squad-wise Summary</Typography>
          <Box sx={{ height: isSm ? 220 : 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={squadStats} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#6366F1" barSize={12} radius={[6,6,6,6]} />
                <Bar dataKey="passed" stackId="pf" fill="#34D399" barSize={12} radius={[4,4,0,0]} />
                <Bar dataKey="failed" stackId="pf" fill="#F87171" barSize={12} radius={[0,0,4,4]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ flex: 1 }}>
        <CardContent>
          <Typography variant="subtitle2" gutterBottom>Team-wise Summary</Typography>
          <Box sx={{ height: isSm ? 220 : 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamStats} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#6366F1" barSize={12} radius={[6,6,6,6]} />
                <Bar dataKey="passed" stackId="pf" fill="#34D399" barSize={12} radius={[4,4,0,0]} />
                <Bar dataKey="failed" stackId="pf" fill="#F87171" barSize={12} radius={[0,0,4,4]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
