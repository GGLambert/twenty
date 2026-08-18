import { Img } from 'react-email';

const logoStyle = {
  marginBottom: '40px',
  backgroundColor: '#212DA3',
};

export const Logo = () => {
  return (
    <Img
      src="https://app.marcea.fr/images/marcea/logo-white.png"
      alt="Marcea Conseil logo"
      width="160"
      height="45"
      style={logoStyle}
    />
  );
};
