import { Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import FormTable from './InStockTable';
import Entypo from '@expo/vector-icons/Entypo';
import styles from '../globalstyle'
import globalstyle from '../globalstyle';

export default function InStockInventory() {
  return (
    <View
      style={[{
        flex: 1,
        paddingHorizontal: 20,
        paddingTop:30,
        justifyContent: 'flex-start',
        gap: 20
      }, globalstyle.background]}
    >
      {/* Top Bar */}
      <View style={{flexDirection: 'row', gap: 10}}>
        <TextInput clearButtonMode='while-editing' placeholder='Search' style={[styles.SearchBar, {flex:3}]}
        />
        {/* Search button */}
        <TouchableOpacity style={{
            backgroundColor: '#D20000', 
            flex: 0.5, 
            alignItems: 'center', 
            justifyContent:'center',
            borderRadius:10
            }}>
            <Entypo name="magnifying-glass" size={20} color="white"/>
        </TouchableOpacity>
        {/* Filter Button */}
        <TouchableOpacity style={{
            backgroundColor: '#D20000', 
            flex: 0.5, 
            alignItems: 'center', 
            justifyContent:'center',
            borderRadius:10
            }}>
            <Entypo name="funnel" size={20} color="white"/>
        </TouchableOpacity>
      </View>

      {/* Row for the text + button */}
      <View style={{flexDirection:'row'}}>
        <Text style={{ fontWeight: 'bold', fontSize: 25, flex: 3 }}>
          In Stock Inventory
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/InStockInventory/form')}
            style={{
            backgroundColor: "#d20000",
            padding: 10,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            height: 40
          }}
        > 
        <View style={{flexDirection: 'row', gap: 10}}>
          <Text style={{color:'white'}}>Add</Text>
          <Entypo name="add-to-list" size={20} color="white" />
        </View>
        </TouchableOpacity>
      </View>

      {/* From InStockTable.js */}
      <FormTable/>

    </View>
  );
}
