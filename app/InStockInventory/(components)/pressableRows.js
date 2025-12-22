import { View } from "react-native";
import { Modal, Pressable, TextInput } from "react-native";

export default function PressableRows(visible){
    return(
              <Modal visible={visible } transparent animationType="fade">
                <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
                  <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
                    <TextInput
                      style={[styles.modalHeader, { borderBottomWidth: editableItem ? 1 : 0 }]}
                      value={editableFields.name ?? ''}
                      editable={editableItem}
                      onChangeText={t => setEditableFields(p => ({ ...p, name: t }))}
                    />
        
                    {['Code','Category','Inventory','Unit'].map((key) => (
                      <View key={key} style={styles.fieldRow}>
                        <Text style={styles.label}>{key}:</Text>
                        <TextInput
                          style={[styles.modalText, { borderBottomWidth: editableItem ? 1 : 0 }]}
                          value={String(editableFields[key.toLowerCase()] ?? '')}
                          editable={editableItem}
                          onChangeText={t => setEditableFields(p => ({ ...p, [key.toLowerCase()]: t }))}
                        />
                      </View>
                    ))}
        
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
                      <Pressable
                        style={styles.button}
                        onPress={() => {
                          if (editableItem) {
                            setTableData(d =>
                              d.map(i => i.code === selectedItem.code ? editableFields : i)
                            );
                            setEditableItem(false);
                          } else setEditableItem(true);
                        }}
                      >
                        <Text style={styles.buttonText}>{editableItem ? 'Save' : 'Edit'}</Text>
                      </Pressable>
        
                      <Pressable
                        style={styles.button}
                        onPress={() => Alert.alert('Delete?', 'Confirm delete', [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'OK', onPress: handleDelete },
                        ])}
                      >
                        <Text style={styles.buttonText}>Delete</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                </Pressable>
              </Modal>
    )
}