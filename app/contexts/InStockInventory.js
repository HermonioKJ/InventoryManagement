import React, { createContext, useContext, useState, useRef, useCallback } from 'react';

const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
  const [filteredData, setFilteredData] = useState([]);
  const getFilteredDataRef = useRef(() => []);

  const getFilteredData = useCallback(() => {
    return getFilteredDataRef.current();
  }, []);

  const updateGetFilteredData = useCallback((fn) => {
    getFilteredDataRef.current = fn;
  }, []);

  return (
    <InventoryContext.Provider value={{ 
      filteredData, 
      setFilteredData,
      getFilteredData,
      updateGetFilteredData
    }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);