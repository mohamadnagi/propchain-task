import { EthereumProvider } from '../types/wallet';

export const formatAddress = (
  address: string,
  startChars: number = 6,
  endChars: number = 4
): string => {
  if (!address) return '';
  if (address.length <= startChars + endChars) return address;
  
  return `${address.substring(0, startChars)}...${address.substring(
    address.length - endChars
  )}`;
};

export const isMetaMaskInstalled = (): boolean => {
  const { ethereum } = window;
  return Boolean(ethereum && ethereum.isMetaMask);
};

export const getEthereumProvider = (): EthereumProvider | null => {
  if (typeof window === 'undefined') return null;
  return window.ethereum || null;
};

export const requestAccounts = async (): Promise<string | null> => {
  const provider = getEthereumProvider();
  
  if (!provider) {
    throw new Error('No Ethereum provider found');
  }

  try {
    const accounts = await provider.request({
      method: 'eth_requestAccounts',
    }) as string[];

    if (accounts && accounts.length > 0) {
      return accounts[0];
    }

    return null;
  } catch (error) {
    console.error('Error requesting accounts:', error);
    throw error;
  }
};

export const getAccounts = async (): Promise<string[]> => {
  const provider = getEthereumProvider();
  
  if (!provider) {
    return [];
  }

  try {
    const accounts = await provider.request({
      method: 'eth_accounts',
    }) as string[];

    return accounts || [];
  } catch (error) {
    console.error('Error getting accounts:', error);
    return [];
  }
};

export const isValidAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

export const storeWalletAddress = (address: string): void => {
  try {
    localStorage.setItem('walletAddress', address);
  } catch (error) {
    console.error('Error storing wallet address:', error);
  }
};

export const getStoredWalletAddress = (): string | null => {
  try {
    return localStorage.getItem('walletAddress');
  } catch (error) {
    console.error('Error getting stored wallet address:', error);
    return null;
  }
};

export const removeStoredWalletAddress = (): void => {
  try {
    localStorage.removeItem('walletAddress');
  } catch (error) {
    console.error('Error removing wallet address:', error);
  }
};
