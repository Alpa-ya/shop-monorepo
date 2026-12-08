import type { Product } from '@shop/contracts';
import type { AsyncState } from '@shop/web-kit';
export default function ProductGrid({ state }: {
    state: AsyncState<{
        items: Product[];
    }>;
}): import("react").JSX.Element;
