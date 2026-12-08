
    export type RemoteKeys = 'checkout/Cart' | 'checkout/Checkout' | 'checkout/OrderConfirmation';
    type PackageType<T> = T extends 'checkout/OrderConfirmation' ? typeof import('checkout/OrderConfirmation') :T extends 'checkout/Checkout' ? typeof import('checkout/Checkout') :T extends 'checkout/Cart' ? typeof import('checkout/Cart') :any;