import { SafeAreaView } from "react-native-safe-area-context";
import { Text, StyleSheet, TouchableHighlight, TouchableOpacity, View, Alert } from "react-native";
import { useRouter, usePathname } from 'expo-router';
import Entypo from '@expo/vector-icons/Entypo';
import globalstyle from '../app/globalstyle'
import { Menu, MenuOptions, MenuOption, MenuTrigger } from 'react-native-popup-menu';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import Papa from 'papaparse';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useInventory } from '../app/contexts/InStockInventory';

export default function TopAppBar(){ 
const pathname = usePathname();
const router = useRouter();
const { getFilteredData } = useInventory();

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

const handleExportPDF = async () => {
  try {
    let data;
    
    if (getFilteredData && typeof getFilteredData === 'function') {
      console.log('Calling getFilteredData from context');
      data = getFilteredData();
      console.log('Filtered data received:', data?.length);
    } else {
      console.log('getFilteredData is not a function or not available');
    }
    
    if (!data || data.length === 0) {
      console.log('No filtered data, falling back to all data');
      const savedData = await AsyncStorage.getItem('inventory');
      if (!savedData) {
        Alert.alert('Error', 'No inventory data to export');
        return;
      }
      data = JSON.parse(savedData);
    }

    if (data.length === 0) {
      Alert.alert('Error', 'No items to export');
      return;
    }

    console.log('Exporting data count:', data.length);

    // Generate table rows
    const tableRows = data.map(item => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 8px; font-size: 10px;">${item.code}</td>
        <td style="border: 1px solid #ddd; padding: 8px; font-size: 10px;">${item.name}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: center; font-size: 10px;">${item.inventory}</td>
        <td style="border: 1px solid #ddd; padding: 8px; font-size: 10px;">${item.unit}</td>
        <td style="border: 1px solid #ddd; padding: 8px; font-size: 10px;">${item.packaging}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right; font-size: 10px;">₱${item.wholesale.toFixed(2)}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: right; font-size: 10px;">₱${item.retail.toFixed(2)}</td>
        <td style="border: 1px solid #ddd; padding: 8px; font-size: 10px;">${item.category}</td>
      </tr>
    `).join('');

    const date = new Date();
    const dateString = date.toLocaleDateString('en-PH', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    // HTML template
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Inventory Report</title>
          <style>
            @page {
              margin: 20px;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 10px;
            }
            h1 {
              text-align: center;
              color: #333;
              font-size: 18px;
              margin: 10px 0;
            }
            .date {
              text-align: center;
              color: #666;
              margin-bottom: 15px;
              font-size: 12px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 10px;
            }
            th {
              background-color: #4CAF50;
              color: white;
              padding: 8px 4px;
              text-align: left;
              border: 1px solid #ddd;
              font-size: 11px;
            }
            td {
              padding: 6px 4px;
            }
            tr:nth-child(even) {
              background-color: #f2f2f2;
            }
            .summary {
              margin-top: 15px;
              font-weight: bold;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <h1>Inventory Report</h1>
          <p class="date">Generated on ${dateString}</p>
          
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Pack</th>
                <th>Wholesale</th>
                <th>Retail</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          
          <p class="summary">Total Items: ${data.length}</p>
        </body>
      </html>
    `;

    // Generate PDF
    const { uri } = await Print.printToFileAsync({ 
      html,
      base64: false 
    });

    // Share PDF
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Export Inventory PDF',
      UTI: 'com.adobe.pdf',
    });

    Alert.alert('Success', `Exported ${data.length} items to PDF`);

  } catch (error) {
    Alert.alert('Error', 'Failed to export PDF');
    console.error('Export error:', error);
  }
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
                <MenuOption onSelect={handleExportPDF}>
                  <Text style={{ padding: 10 }}>Export to PDF</Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
        </SafeAreaView>
    );
}