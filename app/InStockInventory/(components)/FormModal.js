import { Alert } from 'react-native';
import { Pressable, TextInput, TouchableOpacity } from 'react-native';
import { Modal, Text, View } from 'react-native';
import styles from '../InStockTable'

export default function AddForm({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={{ flex: 1,
    backgroundColor: 'rgba(0,0,0,.5)',
    justifyContent: 'center',
    alignItems: 'center',
  }} onPress={onClose}>
        <Pressable style={{width: '80%'}}>
        <View style={{ backgroundColor: 'white', padding: 20 }}>
          <Text style={{fontSize: 22, fontWeight: 'bold', marginBottom: 15}}>Add Item</Text>
          <TouchableOpacity onPress={() => Alert.alert('Notification', 'Data has successfully been added')}>
            <Text>Test</Text>
          </TouchableOpacity>
        </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}


