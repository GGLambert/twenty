import { Img } from 'react-email';

import { getDefaultWorkspaceLogoUrl } from 'src/constants/DefaultWorkspaceLogo';

const logoStyle = {
  marginBottom: '40px',
  backgroundColor: '#212DA3',
};

type LogoProps = {
  frontBaseUrl?: string;
};

export const Logo = ({ frontBaseUrl }: LogoProps) => {
  return (
    <Img
      src={getDefaultWorkspaceLogoUrl(frontBaseUrl)}
      alt="Marcea Conseil logo"
      width="160"
      height="45"
      style={logoStyle}
    />
  );
};
