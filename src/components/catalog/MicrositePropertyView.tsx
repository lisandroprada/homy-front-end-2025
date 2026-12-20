'use client';

import dynamic from 'next/dynamic';

// The legacy view still renders on the server. Its styles are preloaded only
// when this component is rendered, instead of being part of the detail route.
const MicrositePropertyView = dynamic(() => import('./MicrositeProperty'));

export default MicrositePropertyView;
