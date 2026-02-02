// app/_layout.js
import { Stack } from 'expo-router';
import TopAppBar from '../components/Top-appBar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import { MenuProvider } from 'react-native-popup-menu';
import { InventoryProvider } from './contexts/InStockInventory';

//customize shit based on the screens
export default function Layout() {
  return (
    <InventoryProvider>
      <MenuProvider>
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
          <TopAppBar/>
          <Stack screenOptions={{headerShown:false}} style={styles.stack}/>
        </SafeAreaView>
      </MenuProvider>
    </InventoryProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column'
  },
  stack: {
    flex: 1,
  },
});