export const DEFAULT_WORKSPACE_LOGO = '/images/marcea/logo-white.png';

export const getDefaultWorkspaceLogoUrl = (frontBaseUrl?: string) =>
  frontBaseUrl
    ? new URL(DEFAULT_WORKSPACE_LOGO, frontBaseUrl).toString()
    : DEFAULT_WORKSPACE_LOGO;
