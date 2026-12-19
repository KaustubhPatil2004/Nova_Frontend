export const authButtonSx = {
  borderRadius: 2,
  fontWeight: 700,
  fontSize: 16,
  textTransform: "none",
  py: 1.3,
  boxShadow: "0 2px 8px rgba(0,93,172,0.10)",
  background: "linear-gradient(90deg, #005DAC 0%, #3383c6 100%)",
  // When rendered as a router link, global a:link/a:visited colours would otherwise win.
  "&, &:link, &:visited, &:hover": { color: "#fff" },
} as const;

export const authLinkSx = {
  fontSize: "0.85rem",
  color: "#005DAC",
  fontWeight: 600,
  textDecoration: "none",
  "&:hover": { textDecoration: "underline" },
} as const;
