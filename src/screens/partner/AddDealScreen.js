import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormScrollView from '../../components/FormScrollView';
import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import PrimaryButton from '../../components/PrimaryButton';
import PhotoViewer from '../../components/PhotoViewer';
import { takePhoto, chooseFromGallery } from '../../utils/pickImage';
import { getDealImage } from '../../utils/dealImage';
import { colors, fontSize, radius, layout } from '../../constants/theme';

const pickupTimes = ['12:00–2:00 PM', '4:00–6:00 PM', '5:00–7:00 PM', '7:00–9:00 PM'];

export default function AddDealScreen({ navigation, route }) {
  // if a dealId is passed in, we are editing an existing deal
  const dealId = route.params?.dealId;
  const editing = dealId ? true : false;

  const [business, setBusiness] = useState(null);
  const [sold, setSold] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState(5);
  const [pickupTime, setPickupTime] = useState('4:00–6:00 PM');
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);

  // load the partner's business details
  useEffect(() => {
    getDoc(doc(db, 'users', auth.currentUser.uid)).then((userDoc) => {
      if (userDoc.exists()) {
        setBusiness(userDoc.data());
      }
    });

    // fill in the form when editing
    if (editing) {
      getDoc(doc(db, 'deals', dealId)).then((dealDoc) => {
        if (dealDoc.exists()) {
          const deal = dealDoc.data();
          setTitle(deal.title);
          setDescription(deal.description);
          setOriginalPrice(deal.originalPrice.toFixed(2));
          setPrice(deal.price.toFixed(2));
          setQuantity(deal.bagsLeft);
          setPickupTime(deal.pickupTime);
          setPhoto(deal.photo || null);
          setSold(deal.sold);
        }
      });
    }
  }, []);

  const getPhoto = async (fromCamera) => {
    setPhotoLoading(true);
    try {
      const newPhoto = fromCamera ? await takePhoto() : await chooseFromGallery();
      if (newPhoto) {
        setPhoto(newPhoto);
      }
    } catch (error) {
      Alert.alert('Photo error', 'Could not load the photo. Please try again.');
    }
    setPhotoLoading(false);
  };

  const changePhoto = () => {
    Alert.alert('Deal photo', 'Add a photo of your surprise bag', [
      { text: 'Take photo', onPress: () => getPhoto(true) },
      { text: 'Choose from gallery', onPress: () => getPhoto(false) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const changeQuantity = (amount) => {
    const newQuantity = quantity + amount;
    if (newQuantity >= 1 && newQuantity <= 50) {
      setQuantity(newQuantity);
    }
  };

  const handlePublish = async () => {
    const original = parseFloat(originalPrice.replace('$', ''));
    const discounted = parseFloat(price.replace('$', ''));

    if (title.trim() === '' || description.trim() === '') {
      Alert.alert('Missing details', 'Please add a title and description.');
      return;
    }
    if (isNaN(original) || isNaN(discounted)) {
      Alert.alert('Check prices', 'Please enter both prices as numbers, e.g. 15.00');
      return;
    }
    if (discounted >= original) {
      Alert.alert('Check prices', 'The discounted price must be lower than the original price.');
      return;
    }

    setSaving(true);

    if (editing) {
      try {
        await updateDoc(doc(db, 'deals', dealId), {
          title: title.trim(),
          description: description.trim(),
          originalPrice: original,
          price: discounted,
          quantity: sold + quantity,
          bagsLeft: quantity,
          pickupTime: pickupTime,
          photo: photo,
        });
        Alert.alert('Deal updated', 'Your changes have been saved.');
        navigation.goBack();
      } catch (error) {
        Alert.alert('Could not save', 'Please check your connection and try again.');
      }
      setSaving(false);
      return;
    }

    try {
      await addDoc(collection(db, 'deals'), {
        partnerId: auth.currentUser.uid,
        shop: business?.name || auth.currentUser.displayName,
        category: business?.businessType || 'Bakery',
        address: business?.address || '',
        title: title.trim(),
        description: description.trim(),
        originalPrice: original,
        price: discounted,
        quantity: quantity,
        bagsLeft: quantity,
        sold: 0,
        pickupTime: pickupTime,
        photo: photo,
        status: 'active',
        createdAt: serverTimestamp(),
      });

      // go to Manage deals and show the "Deal published" banner
      navigation.navigate('PartnerMain', { screen: 'Deals', params: { publishedBags: quantity } });
    } catch (error) {
      Alert.alert('Could not publish', 'Please check your connection and try again.');
    }
    setSaving(false);
  };

  // show the partner's own photo, or a default one for their business type
  const image = getDealImage({ photo: photo, category: business?.businessType });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editing ? 'Edit deal' : 'Add new deal'}</Text>
      </View>

      <FormScrollView contentContainerStyle={styles.content}>
        <View>
          <TouchableOpacity onPress={() => setShowPhoto(true)} activeOpacity={0.9}>
            <Image source={image} style={styles.image} />
          </TouchableOpacity>

          {photoLoading && (
            <View style={styles.photoLoading}>
              <ActivityIndicator size="large" color={colors.white} />
            </View>
          )}

          <TouchableOpacity style={styles.changePhoto} onPress={changePhoto}>
            <Ionicons name="camera-outline" size={18} color={colors.primaryDark} />
            <Text style={styles.changePhotoText}>{photo ? 'Change photo' : 'Add photo'}</Text>
          </TouchableOpacity>
        </View>

        {photo && <Text style={styles.photoHint}>Tap the photo to view it full screen.</Text>}

        <PhotoViewer visible={showPhoto} source={image} onClose={() => setShowPhoto(false)} />

        <Text style={styles.label}>Deal title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Surprise Bread Bag"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="What's in the bag? Mention any allergens."
          placeholderTextColor={colors.textMuted}
          multiline
        />

        <View style={styles.priceRow}>
          <View style={styles.priceBox}>
            <Text style={styles.label}>Original price</Text>
            <TextInput
              style={styles.input}
              value={originalPrice}
              onChangeText={setOriginalPrice}
              placeholder="$15.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.priceBox}>
            <Text style={styles.label}>Discounted price</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              placeholder="$4.99"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <Text style={styles.label}>{editing ? 'Bags left' : 'Quantity available'}</Text>
        <View style={styles.stepper}>
          <TouchableOpacity style={styles.stepButton} onPress={() => changeQuantity(-1)}>
            <Ionicons name="remove" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.stepText}>{quantity} bags</Text>
          <TouchableOpacity style={[styles.stepButton, styles.stepPlus]} onPress={() => changeQuantity(1)}>
            <Ionicons name="add" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Pickup today</Text>
        <View style={styles.chips}>
          {pickupTimes.map((time) => (
            <TouchableOpacity
              key={time}
              style={[styles.chip, pickupTime === time && styles.chipActive]}
              onPress={() => setPickupTime(time)}
            >
              <Ionicons name="time-outline" size={16} color={pickupTime === time ? colors.white : colors.textMuted} />
              <Text style={[styles.chipText, pickupTime === time && styles.chipTextActive]}>{time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.note}>Your deal will be visible to nearby food savers right away.</Text>

        {saving ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        ) : (
          <PrimaryButton title={editing ? 'Save changes' : 'Publish deal'} onPress={handlePublish} />
        )}
      </FormScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    padding: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
    marginBottom: 8,
  },
  photoLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 8,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhoto: {
    position: 'absolute',
    right: 12,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  changePhotoText: {
    fontSize: fontSize.small + 1,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  photoHint: {
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginBottom: 8,
  },
  label: {
    fontSize: fontSize.label,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    height: 54,
    fontSize: fontSize.body,
    color: colors.text,
    marginBottom: 16,
  },
  textArea: {
    height: 110,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  priceRow: {
    flexDirection: 'row',
    gap: 12,
  },
  priceBox: {
    flex: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 8,
    marginBottom: 16,
  },
  stepButton: {
    width: 44,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPlus: {
    backgroundColor: colors.primaryLight,
  },
  stepText: {
    fontSize: fontSize.body,
    color: colors.text,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.small + 1,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  note: {
    fontSize: fontSize.small,
    color: colors.textMuted,
    marginBottom: 14,
  },
  loader: {
    height: 56,
  },
});
