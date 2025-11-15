import React, { createContext, useState, useEffect, useCallback } from 'react';
import { WalletContextType, WalletState } from '../types/wallet';
import {
  requestAccounts,
  getAccounts,
  getEthereumProvider,
  storeWalletAddress,
  getStoredWalletAddress,
  removeStoredWalletAddress,
} from '../utils/wallet';

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

interface WalletProviderProps {
  children: React.ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletState, setWalletState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const disconnect = useCallback(() => {
    setWalletState({
      address: null,
      isConnected: false,
      isConnecting: false,
      error: null,
    });
    removeStoredWalletAddress();
    setIsModalOpen(false);
  }, []);

  const handleAccountsChanged = useCallback((accounts: unknown) => {
    const accountsArray = accounts as string[];
    
    if (accountsArray.length === 0) {
      disconnect();
    } else if (accountsArray[0] !== walletState.address) {
      setWalletState({
        address: accountsArray[0],
        isConnected: true,
        isConnecting: false,
        error: null,
      });
      storeWalletAddress(accountsArray[0]);
    }
  }, [walletState.address, disconnect]);

  const handleChainChanged = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    const provider = getEthereumProvider();

    if (provider) {
      provider.on('accountsChanged', handleAccountsChanged);
      provider.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (provider) {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [handleAccountsChanged, handleChainChanged]);

  useEffect(() => {
    const checkConnection = async () => {
      const storedAddress = getStoredWalletAddress();
      
      if (storedAddress) {
        try {
          const accounts = await getAccounts();
          
          if (accounts.length > 0 && accounts[0] === storedAddress) {
            setWalletState({
              address: storedAddress,
              isConnected: true,
              isConnecting: false,
              error: null,
            });
          } else {
            removeStoredWalletAddress();
          }
        } catch (error) {
          console.error('Error checking connection:', error);
          removeStoredWalletAddress();
        }
      }
    };

    checkConnection();
  }, []);

  const connect = async () => {
    setWalletState(prev => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      const address = await requestAccounts();

      if (address) {
        setWalletState({
          address,
          isConnected: true,
          isConnecting: false,
          error: null,
        });
        storeWalletAddress(address);
        setShowSuccessToast(true);
        closeModal();
      } else {
        throw new Error('No address returned from wallet');
      }
    } catch (error) {
      let errorMessage = 'Failed to connect wallet';

      if (error instanceof Error) {
        if (error.message.includes('User rejected')) {
          errorMessage = 'Connection request was rejected';
        } else {
          errorMessage = error.message;
        }
      }

      setWalletState({
        address: null,
        isConnected: false,
        isConnecting: false,
        error: errorMessage,
      });

      throw error;
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const closeSuccessToast = () => setShowSuccessToast(false);

  const value: WalletContextType = {
    ...walletState,
    connect,
    disconnect,
    openModal,
    closeModal,
    isModalOpen,
    showSuccessToast,
    closeSuccessToast,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

