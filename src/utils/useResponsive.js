import { useWindowDimensions } from 'react-native';
import { layout } from '../constants/theme';

// tells screens what size of device they are running on
export default function useResponsive() {
  const { width, height } = useWindowDimensions();

  return {
    width: width,
    height: height,
    isSmallPhone: width < layout.smallPhone,
    isTablet: width >= layout.tablet,
  };
}
