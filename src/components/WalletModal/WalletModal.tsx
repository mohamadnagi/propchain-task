import React, { useState } from 'react';
import { X, Wallet, ExternalLink, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useWallet } from '../../hooks/useWallet';
import { isMetaMaskInstalled } from '../../utils/wallet';
import { WalletType, Wallet as WalletItem } from '../../types/wallet';

const METAMASK_INSTALL_URL = 'https://metamask.io/download/';

export const WalletModal: React.FC = () => {
  const { isModalOpen, closeModal, connect, isConnecting, error, address } = useWallet();
  const [localError, setLocalError] = useState<string | null>(null);

  if (!isModalOpen) return null;

  const wallets: WalletItem[] = [
    {
      name: 'MetaMask',
      type: WalletType.METAMASK,
      icon: '🦊',
      installed: isMetaMaskInstalled(),
      installUrl: METAMASK_INSTALL_URL,
    },
  ];

  const handleConnect = async (wallet: WalletItem) => {
    if (!wallet.installed) {
      return;
    }

    setLocalError(null);

    try {
      await connect();
    } catch (err) {
      console.error('Connection error:', err);
      
      if (err instanceof Error) {
        if (err.message.includes('User rejected')) {
          setLocalError('You rejected the connection request. Please try again.');
        } else {
          setLocalError(err.message);
        }
      } else {
        setLocalError('Failed to connect wallet. Please try again.');
      }
    }
  };

  const handleClose = () => {
    setLocalError(null);
    closeModal();
  };

  const displayError = localError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {address ? 'Wallet Connected' : 'Connect Wallet'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {address ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center py-4">
                <CheckCircle className="w-16 h-16 text-emerald-500" />
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Connected Address</p>
                <p className="text-lg font-mono font-semibold text-gray-900 break-all bg-gray-50 p-3 rounded-lg">
                  {address}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-500 text-white rounded-lg font-medium hover:from-blue-700 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <p className="text-gray-600 text-sm mb-4">
                Connect your wallet to access blockchain features
              </p>

              {displayError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-red-800 font-medium">Connection Error</p>
                    <p className="text-sm text-red-600 mt-1">{displayError}</p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {wallets.map((wallet) => (
                  <div key={wallet.type}>
                    {wallet.installed ? (
                      <button
                        onClick={() => handleConnect(wallet)}
                        disabled={isConnecting}
                        className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-3xl">{wallet.icon}</span>
                            <div className="text-left">
                              <p className="font-semibold text-gray-900 group-hover:text-blue-600">
                                {wallet.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                {isConnecting ? 'Connecting...' : 'Click to connect'}
                              </p>
                            </div>
                          </div>
                          {isConnecting ? (
                            <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                          ) : (
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          )}
                        </div>
                      </button>
                    ) : (
                      <div className="w-full p-4 border-2 border-gray-200 rounded-lg bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-3xl opacity-50">{wallet.icon}</span>
                            <div className="text-left">
                              <p className="font-semibold text-gray-500">
                                {wallet.name}
                              </p>
                              <p className="text-sm text-gray-400">Not installed</p>
                            </div>
                          </div>
                          <a
                            href={wallet.installUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            <span>Install</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">New to Web3?</span>
                  <br />
                  Start by installing MetaMask, a secure wallet for accessing blockchain apps.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

