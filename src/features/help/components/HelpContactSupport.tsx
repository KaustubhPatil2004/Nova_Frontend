import { Box, Chip, Link, Typography } from '@mui/material';
import Email from '@mui/icons-material/Email';
import MenuBook from '@mui/icons-material/MenuBook';
import ConfirmationNumber from '@mui/icons-material/ConfirmationNumber';
import Chat from '@mui/icons-material/Chat';
import type { ReactNode } from 'react';

/**
 * Contact / support options. Endpoints are read from Vite env vars with sensible fallbacks so they
 * can be configured per environment without code changes. Live Chat is a disabled placeholder for a
 * future integration, per the spec.
 */
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL ?? 'nova-support@healthrx.co.in';
const DOCS_URL = import.meta.env.VITE_DOCS_URL ?? 'https://nova.healthrx.co.in/docs';
const TICKET_URL = import.meta.env.VITE_SUPPORT_TICKET_URL ?? 'https://nova.healthrx.co.in/support';

function SupportRow({
  icon,
  title,
  description,
  href,
  disabled,
  badge,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  href?: string;
  disabled?: boolean;
  badge?: string;
}) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.75,
        borderRadius: 2,
        border: (t) => `1px solid ${t.palette.divider}`,
        opacity: disabled ? 0.55 : 1,
        cursor: disabled ? 'default' : 'pointer',
        '&:hover': disabled ? undefined : { borderColor: (t) => t.palette.primary.main },
      }}
    >
      <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {title} {badge && <Chip label={badge} size="small" sx={{ ml: 0.5 }} />}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      </Box>
    </Box>
  );

  if (disabled || !href) return content;

  const isMail = href.startsWith('mailto:');
  return (
    <Link
      href={href}
      underline="none"
      target={isMail ? undefined : '_blank'}
      rel={isMail ? undefined : 'noopener noreferrer'}
      color="inherit"
      aria-label={title}
    >
      {content}
    </Link>
  );
}

export default function HelpContactSupport() {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
        Contact Support
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <SupportRow
          icon={<Email />}
          title="Email us"
          description={SUPPORT_EMAIL}
          href={`mailto:${SUPPORT_EMAIL}`}
        />
        <SupportRow
          icon={<MenuBook />}
          title="Documentation"
          description="Read the full product documentation"
          href={DOCS_URL}
        />
        <SupportRow
          icon={<ConfirmationNumber />}
          title="Raise a Ticket"
          description="Report an issue to the support team"
          href={TICKET_URL}
        />
        <SupportRow
          icon={<Chat />}
          title="Live Chat"
          description="Chat with us in real time"
          disabled
          badge="Coming soon"
        />
      </Box>
    </Box>
  );
}
