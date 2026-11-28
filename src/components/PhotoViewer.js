import { Modal, View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

// shows a photo full screen on a dark background
export default function PhotoViewer({ visible, source, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.background}>
        <TouchableOpacity style={styles.close} onPress={onClose}>
          <Ionicons name="close" size={30} color={colors.white} />
        </TouchableOpacity>
        {source && <Image source={source} style={styles.image} resizeMode="contain" />}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  close: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    padding: 6,
  },
  image: {
    width: '100%',
    height: '80%',
  },
});
