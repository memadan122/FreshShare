import { KeyboardAvoidingView, ScrollView, Platform } from 'react-native';

// scroll view for forms that moves out of the way of the keyboard,
// so the field you are typing in is never hidden
export default function FormScrollView({ children, contentContainerStyle }) {
  if (Platform.OS === 'ios') {
    return (
      <ScrollView
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={contentContainerStyle} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
