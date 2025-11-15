export interface EthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
  selectedAddress: string | null;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface WalletContextType extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  openModal: () => void;
  closeModal: () => void;
  isModalOpen: boolean;
  showSuccessToast: boolean;
  closeSuccessToast: () => void;
}

export enum WalletType {
  METAMASK = 'MetaMask',
}

export interface Wallet {
  name: string;
  type: WalletType;
  icon: string;
  installed: boolean;
  installUrl?: string;
}

