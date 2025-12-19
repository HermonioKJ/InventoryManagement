import { Text, StyleSheet, TouchableHighlight } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import globalstyle from '../globalstyle';
import { router } from 'expo-router';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={globalstyle.container}>
      <Text>Welcome Screen</Text>
      <TouchableHighlight onPress={() => router.push('/EncodeSales/form')}>
            <Text>Form</Text>
      </TouchableHighlight>
    </SafeAreaView>
  );
}
