import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, fontSize, radius } from '../../constants/theme';

export default function ScanCodeScreen({ navigation, route }) {
  // when opened from an order, the scanned code must match that order
  const expectedOrderId = route.params?.orderId;

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);

  const showError = (title, message) => {
    Alert.alert(title, message, [{ text: 'OK', onPress: () => setScanned(false) }]);
  };

  const checkOrder = async (orderId) => {
    if (expectedOrderId && orderId !== expectedOrderId) {
      showError('Wrong order', 'This pickup code is for a different order.');
      return;
    }

    try {
      const orderDoc = await getDoc(doc(db, 'orders', orderId));
      if (!orderDoc.exists() || orderDoc.data().partnerId !== auth.currentUser.uid) {
        showError('Order not found', 'This pickup code is not for your shop.');
        return;
      }
      if (orderDoc.data().status === 'Picked up') {
        showError('Already collected', 'This bag has already been picked up.');
        return;
      }
      navigation.replace('PickupVerification', { orderId: orderId });
    } catch (error) {
      showError('Order not found', 'This pickup code is not for your shop.');
    }
  };

  const handleScan = ({ data }) => {
    setScanned(true);

    // our QR codes look like "freshshare:<order id>"
    if (!data.startsWith('freshshare:')) {
      showError('Not a FreshShare code', 'Please scan the pickup code in the customer’s app.');
      return;
    }
    checkOrder(data.replace('freshshare:', ''));
  };

  const handleCodeSubmit = async () => {
    if (code.trim() === '') return;
    setChecking(true);

    let orderCode = code.trim().toUpperCase();
    if (!orderCode.startsWith('FS-')) {
      orderCode = 'FS-' + orderCode;
    }

    try {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('partnerId', '==', auth.currentUser.uid),
        where('code', '==', orderCode)
      );
      const result = await getDocs(ordersQuery);

      if (result.empty) {
        Alert.alert('Not found', 'No order with code ' + orderCode + ' for your shop.');
      } else {
        setShowCodeBox(false);
        setScanned(true);
        checkOrder(result.docs[0].id);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not check the code. Please try again.');
    }
    setChecking(false);
  };

  // still loading the permission status
  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Ionicons name="camera-outline" size={56} color={colors.white} />
        <Text style={styles.permissionTitle}>Camera access needed</Text>
        <Text style={styles.permissionText}>We use the camera to scan your customers' pickup codes.</Text>
        <PrimaryButton title="Allow camera" onPress={requestPermission} style={styles.permissionButton} />
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.goBack}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan pickup code</Text>
        <TouchableOpacity onPress={() => setTorch(!torch)}>
          <Ionicons name={torch ? 'flashlight' : 'flashlight-outline'} size={26} color={colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.cameraBox}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={scanned ? undefined : handleScan}
        />

        <View style={styles.frame}>
          <View style={styles.scanLine} />
        </View>

        <View style={styles.statusPill}>
          <Ionicons name="scan-outline" size={18} color={colors.white} />
          <Text style={styles.statusText}>{scanned ? 'Checking code…' : 'Looking for pickup code…'}</Text>
        </View>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.hintTitle}>Hold the QR code inside the frame</Text>
        <Text style={styles.hintText}>
          Ask the customer to open their pickup code.{'\n'}Verification doesn’t mark the bag as picked up.
        </Text>

        <TouchableOpacity style={styles.codeButton} onPress={() => setShowCodeBox(true)}>
          <Ionicons name="keypad-outline" size={22} color={colors.primary} />
          <Text style={styles.codeButtonText}>Enter order code instead</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showCodeBox} transparent animationType="slide" onRequestClose={() => setShowCodeBox(false)}>
        {/* keeps the code box above the keyboard */}
        <KeyboardAvoidingView
          style={styles.modalBackground}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Enter order code</Text>
            <Text style={styles.modalText}>The code is shown under the customer's QR code, e.g. FS-48213.</Text>
            <TextInput
              style={styles.input}
              value={code}
              onChangeText={setCode}
              placeholder="FS-12345"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              autoFocus
            />
            {checking ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ height: 56 }} />
            ) : (
              <PrimaryButton title="Check code" onPress={handleCodeSubmit} />
            )}
            <TouchableOpacity onPress={() => setShowCodeBox(false)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.darkBackground,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: {
    flex: 1,
    fontSize: 24,
    color: colors.white,
  },
  cameraBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 4,
    borderColor: colors.white,
    borderRadius: radius.lg,
    justifyContent: 'center',
  },
  scanLine: {
    height: 2,
    backgroundColor: colors.primary,
    marginHorizontal: 8,
  },
  statusPill: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  statusText: {
    color: colors.white,
    fontSize: fontSize.label,
  },
  bottom: {
    padding: 20,
    alignItems: 'center',
  },
  hintTitle: {
    fontSize: fontSize.heading - 2,
    fontWeight: '600',
    color: colors.white,
  },
  hintText: {
    fontSize: fontSize.label,
    color: '#C9CFCB',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  codeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    marginTop: 24,
  },
  codeButtonText: {
    fontSize: fontSize.body + 1,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  permissionTitle: {
    fontSize: fontSize.heading,
    fontWeight: '700',
    color: colors.white,
    marginTop: 16,
  },
  permissionText: {
    fontSize: fontSize.body,
    color: '#C9CFCB',
    textAlign: 'center',
    marginTop: 8,
  },
  permissionButton: {
    width: '100%',
    marginTop: 24,
  },
  goBack: {
    color: colors.white,
    fontSize: fontSize.body,
    marginTop: 18,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: 24,
  },
  modalTitle: {
    fontSize: fontSize.heading,
    fontWeight: '700',
    color: colors.text,
  },
  modalText: {
    fontSize: fontSize.label,
    color: colors.textMuted,
    marginTop: 6,
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    height: 56,
    fontSize: fontSize.heading,
    color: colors.text,
    marginBottom: 16,
  },
  cancel: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: fontSize.body,
    marginTop: 16,
  },
});
