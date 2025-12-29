import { StyleSheet } from "react-native";

export default StyleSheet.create({
  row: { flexDirection: 'row', padding: 12, borderBottomWidth: 1 },
  cell: { flex: 1, textAlign: 'center' },
  name: { flex: 2 },
  headerText: { flex: 1, textAlign: 'center', color: 'white', fontWeight: 'bold' },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: { backgroundColor: 'white', width: '80%', padding: 20, borderRadius: 10 },
  modalHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  label: { width: 90, fontWeight: 'bold' },
  modalText: { flex: 1, paddingVertical: 4 },
  button: { padding: 10, alignItems: 'center', borderRadius: 6 },
  buttonText: { color: 'white', fontWeight: 'bold'},
  SearchBar: { borderWidth: 1, borderColor: 'black', borderRadius: 10, paddingHorizontal: 10 },
});