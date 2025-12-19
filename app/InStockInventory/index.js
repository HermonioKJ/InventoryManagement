import { Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import FormTable from './InStockTable';
import globalstyle from '../globalstyle';

export default function InStockInventory() {
  return (
    <View
      style={[{
        flex: 1,
        padding: 20,
      }, globalstyle.background]}
    >
      {/* From InStockTable.js */}
      <FormTable/>

    </View>
  );
}
