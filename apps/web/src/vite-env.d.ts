/// <reference types="vite/client" />

interface Window {
  Accept?: {
    dispatchData: (secureData: unknown, responseHandler: (response: unknown) => void) => void;
  };
}
