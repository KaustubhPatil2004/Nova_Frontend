import type { ReactElement } from 'react';
import RocketLaunch from '@mui/icons-material/RocketLaunch';
import FactCheck from '@mui/icons-material/FactCheck';
import PlayCircle from '@mui/icons-material/PlayCircle';
import Assessment from '@mui/icons-material/Assessment';
import Settings from '@mui/icons-material/Settings';
import Build from '@mui/icons-material/Build';
import HelpOutline from '@mui/icons-material/HelpOutline';
import type { SvgIconProps } from '@mui/material';

/**
 * Maps the string `icon` key stored in help content to an MUI icon element. Keeping icons out of the
 * JSON keeps content UI-agnostic (and safe to serve from the API) while still letting each category
 * render its own glyph. Unknown keys fall back to a generic help icon.
 */
const ICONS: Record<string, (props: SvgIconProps) => ReactElement> = {
  RocketLaunch: (p) => <RocketLaunch {...p} />,
  FactCheck: (p) => <FactCheck {...p} />,
  PlayCircle: (p) => <PlayCircle {...p} />,
  Assessment: (p) => <Assessment {...p} />,
  Settings: (p) => <Settings {...p} />,
  Build: (p) => <Build {...p} />,
};

export function renderHelpIcon(key: string, props: SvgIconProps = {}): ReactElement {
  const factory = ICONS[key] ?? ((p: SvgIconProps) => <HelpOutline {...p} />);
  return factory(props);
}
