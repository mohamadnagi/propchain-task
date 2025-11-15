import { useContext } from 'react';
import { WalletContext } from '../context/WalletContext';
import { WalletContextType } from '../types/wallet';

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);

  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }

  return context;
};
