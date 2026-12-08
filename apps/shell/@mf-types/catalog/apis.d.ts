
    export type RemoteKeys = 'catalog/Home' | 'catalog/Catalogue' | 'catalog/ProductDetail';
    type PackageType<T> = T extends 'catalog/ProductDetail' ? typeof import('catalog/ProductDetail') :T extends 'catalog/Catalogue' ? typeof import('catalog/Catalogue') :T extends 'catalog/Home' ? typeof import('catalog/Home') :any;