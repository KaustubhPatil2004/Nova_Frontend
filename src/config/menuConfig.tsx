import {
    Dashboard,
    Assessment,
    People,
    BugReport,
    Storage,
    PlayArrow,
    Stop,
    Settings,
    Analytics,
    Report,
    Schedule,
    Group,
    Security
} from '@mui/icons-material';
import { MenuItem } from '../components/layout/SidebarMenuItem';

export const menuItems: MenuItem[] = [
    // Main Navigation
    {
        text: 'Dashboard',
        shortText: 'Dashboard',
        icon: <Dashboard />,
        onClick: () => console.log('Navigate to Dashboard'),
    },

    // Test Management Section
    {
        text: 'Test Management',
        shortText: 'Test Mgmt',
        icon: <Assessment />,
        divider: true,
    },
    {
        text: 'Test Actions',
        shortText: 'Actions',
        icon: <Assessment />,
        onClick: () => console.log('Navigate to Test Actions'),
    },
    {
        text: 'Test Cases',
        shortText: 'Test Cases',
        icon: <BugReport />,
        onClick: () => console.log('Navigate to Test Cases'),
    },
    {
        text: 'Test Suites',
        shortText: 'Suites',
        icon: <Storage />,
        onClick: () => console.log('Navigate to Test Suites'),
    },

    // Execution Section
    {
        text: 'Execution',
        shortText: 'Execution',
        icon: <PlayArrow />,
        divider: true,
    },
    {
        text: 'Test Execution',
        shortText: 'Execute',
        icon: <PlayArrow />,
        onClick: () => console.log('Navigate to Test Execution'),
    },
    {
        text: 'Test Reports',
        shortText: 'Reports',
        icon: <Analytics />,
        onClick: () => console.log('Navigate to Test Reports'),
    },

];