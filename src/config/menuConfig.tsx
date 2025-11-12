import {
    Dashboard,
    Assessment,
    People,
    Settings,
    BugReport,
    Storage,
    PlayArrow,
    Stop,
    Person,
    Security,
    Build,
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
        shortText: 'Testing',
        icon: <Assessment />,
        divider: true,
    },
    {
        text: 'Test Actions',
        shortText: 'Actions',
        icon: <Assessment />,
    },
    {
        text: 'Test Cases',
        shortText: 'Test Cases',
        icon: <BugReport />,
        onClick: () => console.log('Navigate to Test Cases'),
    },
    {
        text: 'Test Suites',
        shortText: 'Test Suites',
        icon: <Storage />,
        onClick: () => console.log('Navigate to Test Suites'),
    },
    // Execution  Section
    {
        text: 'Execution',
        icon: <People />,
        divider: true,
    },
    {
        text: 'Test Execution',
        shortText: 'Execution',
        icon: <PlayArrow />,
        onClick: () => console.log('Navigate to Test Execution'),
    },
    {
        text: 'Test Results',
        shortText: 'Results',
        icon: <Stop />,
        onClick: () => console.log('Navigate to Test Results'),
    },

];