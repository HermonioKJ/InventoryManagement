import { SafeAreaView } from 'react-native-safe-area-context';
import globalstyle from '../globalstyle';
import { Text } from 'react-native';


export default function Form() {
  return (
    <SafeAreaView style={{backgroundColor:'white', flex: 1, paddingHorizontal: 30, gap: 20}}>
      <Text style={{fontWeight:'bold', fontSize:25}}>In Stock Inventory</Text>
    </SafeAreaView>
  );
}


