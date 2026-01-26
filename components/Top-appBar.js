import { SafeAreaView } from "react-native-safe-area-context";
import { Text, StyleSheet, TouchableHighlight, TouchableOpacity, View, Alert } from "react-native";
import { useRouter, usePathname } from 'expo-router';
import Entypo from '@expo/vector-icons/Entypo';
import globalstyle from '../app/globalstyle'
import { Menu, MenuOptions, MenuOption, MenuTrigger } from 'react-native-popup-menu';
import * as DocumentPicker from 'expo-document-picker';
import Papa from 'papaparse';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TopAppBar(){
const pathname = usePathname();
const router = useRouter();

const styles = StyleSheet.create({
  TopApp: {
    height: 120,
    paddingLeft: 20,
    paddingTop: 10,
    flexDirection: 'row'
  },
  homeButton:{
    alignItems: 'flex-end',
    justifyContent:'center',
    marginRight: 20,
  },
  backButton:{
    alignItems: 'flex-end',
    justifyContent:'center',
    marginRight: 20,
  }
})

const routerForBack = ['/EncodeSales/form','/InStockInventory/form']

const GoToHome = () => {
    router.push('/')
}

const handleImportCSV = async () => {
  try {
    // Pick CSV file
    const result = await DocumentPicker.getDocumentAsync({
      type: 'text/csv',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return;
    }

    const response = await fetch(result.assets[0].uri);
    const csvText = await response.text();

    Papa.parse(csvText, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {

          const importedData = results.data.map(row => ({
            code: row.code || row.Code || '',
            name: row.name || row.Name || '',
            inventory: Number(row.inventory || row.Inventory) || 0,
            unit: row.unit || row.Unit || '',
            packaging: row.packaging || row.Packaging || '',
            wholesale: Number(row.wholesale || row.Wholesale) || 0,
            retail: Number(row.retail || row.Retail) || 0,
            category: row.category || row.Category || '',
          }));

          const validData = importedData.filter(item => item.code && item.name);

          if (validData.length === 0) {
            Alert.alert('Error', 'No valid data found in CSV');
            return;
          }

          await AsyncStorage.setItem('inventory', JSON.stringify(validData));

          Alert.alert(
            'Success', 
            `Imported ${validData.length} items successfully!\n\nPlease refresh the inventory page.`,
            [
              {
                text: 'OK',
                onPress: () => {
                  if (pathname !== '/InStockInventory') {
                    router.push('/InStockInventory');
                  }
                }
              }
            ]
          );
        } catch (error) {
          Alert.alert('Error', 'Failed to save imported data');
          console.error(error);
        }
      },
      error: (error) => {
        Alert.alert('Error', 'Failed to parse CSV file');
        console.error(error);
      }
    });

  } catch (err) {
    if (!DocumentPicker.isCancel(err)) {
      Alert.alert('Error', 'Failed to import CSV file');
      console.error(err);
    }
  }
};

const handleExportCSV = () => {
  Alert.alert('Coming Soon', 'Export CSV feature will be added soon!');
};

if (pathname === '/') {
  return <SafeAreaView style={[styles.TopApp, globalstyle.themeColor1]} />;
}

return(
        <SafeAreaView style={[styles.TopApp, globalstyle.themeColor1]} edges={['top', 'left', 'right']}>
         {routerForBack.includes(pathname) ? (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Entypo name="chevron-left" size={40} color="white" />
            </TouchableOpacity>
          ) : (
            <TouchableHighlight onPress={GoToHome} style={styles.backButton}>
              <Entypo name="home" size={40} color="white" />
            </TouchableHighlight>
          )}

            <View style={{flex:1}}/>

            <Menu>
              <MenuTrigger customStyles={{alignItems:'center', justifyContent:'center'}}>
                  <View style={{alignItems:'center', justifyContent:'center'}}>
                    <Entypo style={{alignItems:'center', justifyContent:'center', padding:10}} name="dots-three-vertical" size={35} color="white" />
                  </View>
              </MenuTrigger>
              <MenuOptions>
                <MenuOption onSelect={handleImportCSV}>
                   <Text style={{ padding: 10 }}>Import CSV</Text>
                </MenuOption>
                <MenuOption onSelect={handleExportCSV}>
                  <Text style={{ padding: 10 }}>Export CSV</Text>
                </MenuOption>
              </MenuOptions>
            </Menu>

        </SafeAreaView>
    );
}