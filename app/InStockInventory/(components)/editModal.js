import React, { memo, useState, useEffect } from 'react';
import {
  Modal,
  Pressable,
  View,
  Text,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
} from 'react-native';
import styles from '../InStock_Styles';
import globalstyle from '../../globalstyle';

const EditModal = memo(({ 
  visible, 
  onClose, 
  editableItem, 
  editableFields, 
  setEditableFields,
  setEditableItem,
  onSave,
  onDelete 
}) => {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);
  
  const handleSave = () => {
    if (editableItem) {
      onSave(editableFields);
      setEditableItem(false);
    } else {
      setEditableItem(true);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete?', 'Confirm delete', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK', onPress: onDelete },
    ]);
  };

  const handleOverlayPress = () => {
    if (keyboardVisible) {
      Keyboard.dismiss();
    } else {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Pressable style={styles.modalOverlay} onPress={handleOverlayPress}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <ScrollView 
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <TextInput
                style={[
                  styles.modalHeader, 
                  { 
                    borderBottomWidth: editableItem ? 1 : 0,
                    minHeight: 60,
                  }
                ]}
                value={editableFields.name ?? ''}
                editable={editableItem}
                onChangeText={t => setEditableFields(p => ({ ...p, name: t }))}
                multiline={true}
                numberOfLines={2}
              />

              {['Code', 'Category', 'Inventory', 'Packaging', 'Wholesale', 'Retail'].map((key) => (
                <View key={key} style={styles.fieldRow}>
                  <Text style={styles.label}>{key}:</Text>
                  <TextInput
                    style={[styles.modalText, { borderBottomWidth: editableItem ? 1 : 0 }]}
                    value={String(editableFields[key.toLowerCase()] ?? '')}
                    editable={editableItem}
                    keyboardType={
                      key === 'Wholesale' || key === 'Retail' || key === 'Inventory' 
                        ? 'numeric' 
                        : 'default'
                    }
                    onChangeText={t => setEditableFields(p => ({ ...p, [key.toLowerCase()]: t }))}
                  />
                </View>
              ))}

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, justifyContent: 'space-evenly' }}>
                <Pressable
                  style={[styles.button, globalstyle.themeColor1, { flex: 1 }]}
                  onPress={handleSave}
                >
                  <Text style={styles.buttonText}>{editableItem ? 'Save' : 'Edit'}</Text>
                </Pressable>

                <Pressable
                  style={[styles.button, globalstyle.themeColor1, { flex: 1 }]}
                  onPress={handleDelete}
                >
                  <Text style={styles.buttonText}>Delete</Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
});

export default EditModal;