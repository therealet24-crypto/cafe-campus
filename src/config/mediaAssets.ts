export interface MediaAssetSpec {
  key: string;
  path: string;
  label: string;
  aspect: 'square' | 'portrait' | 'landscape';
  category: 'character' | 'mascot' | 'menu' | 'squishy' | 'sticker';
}

/**
 * Registry of transparent PNG/WebP assets generated via Google Flow (Nano Banana 2.1).
 * Place exported files in `C:\Users\ADMIN\cafe-campus\public\assets\images\`.
 */
export const MEDIA_ASSETS: Record<string, MediaAssetSpec> = {
  // Barista Mama & Student Regulars
  'barista-mama': {
    key: 'barista-mama',
    path: '/assets/images/barista-mama.png',
    label: 'Barista Mama',
    aspect: 'square',
    category: 'character',
  },
  'customer-stella': {
    key: 'customer-stella',
    path: '/assets/images/customer-stella.png',
    label: 'Stella (NUS)',
    aspect: 'square',
    category: 'character',
  },
  'customer-yuki': {
    key: 'customer-yuki',
    path: '/assets/images/customer-yuki.png',
    label: 'Yuki (TP)',
    aspect: 'square',
    category: 'character',
  },
  'customer-amir': {
    key: 'customer-amir',
    path: '/assets/images/customer-amir.png',
    label: 'Amir (SMU)',
    aspect: 'square',
    category: 'character',
  },
  'customer-priya': {
    key: 'customer-priya',
    path: '/assets/images/customer-priya.png',
    label: 'Priya (NTU)',
    aspect: 'square',
    category: 'character',
  },

  // 4 Café Campus Mascots
  'mascot-locked-in-latte': {
    key: 'mascot-locked-in-latte',
    path: '/assets/images/mascot-locked-in-latte.png',
    label: 'Locked-In Latte',
    aspect: 'square',
    category: 'mascot',
  },
  'mascot-burnt-out-brownie': {
    key: 'mascot-burnt-out-brownie',
    path: '/assets/images/mascot-burnt-out-brownie.png',
    label: 'Burnt-Out Brownie',
    aspect: 'square',
    category: 'mascot',
  },
  'mascot-flow-state-frappe': {
    key: 'mascot-flow-state-frappe',
    path: '/assets/images/mascot-flow-state-frappe.png',
    label: 'Flow-State Frappé',
    aspect: 'square',
    category: 'mascot',
  },
  'mascot-care-free-croissant': {
    key: 'mascot-care-free-croissant',
    path: '/assets/images/mascot-care-free-croissant.png',
    label: 'Care-Free Croissant',
    aspect: 'square',
    category: 'mascot',
  },

  // CBTL Drinks & Cakes
  'cup-mocha-ice-blended': {
    key: 'cup-mocha-ice-blended',
    path: '/assets/images/cup-mocha-ice-blended.png',
    label: 'Mocha Ice Blended®',
    aspect: 'square',
    category: 'menu',
  },
  'cup-vanilla-ice-blended': {
    key: 'cup-vanilla-ice-blended',
    path: '/assets/images/cup-vanilla-ice-blended.png',
    label: 'Vanilla Ice Blended®',
    aspect: 'square',
    category: 'menu',
  },
  'cup-dark-choco-ib': {
    key: 'cup-dark-choco-ib',
    path: '/assets/images/cup-dark-choco-ib.png',
    label: 'Pure Dark Choco IB',
    aspect: 'square',
    category: 'menu',
  },
  'cup-spiced-mocha': {
    key: 'cup-spiced-mocha',
    path: '/assets/images/cup-spiced-mocha.png',
    label: 'Spiced Mocha Latte',
    aspect: 'square',
    category: 'menu',
  },
  'cup-cappuccino': {
    key: 'cup-cappuccino',
    path: '/assets/images/cup-cappuccino.png',
    label: 'Classic Cappuccino',
    aspect: 'square',
    category: 'menu',
  },
  'cup-caramel-macchiato': {
    key: 'cup-caramel-macchiato',
    path: '/assets/images/cup-caramel-macchiato.png',
    label: 'Caramel Macchiato',
    aspect: 'square',
    category: 'menu',
  },
  'cup-matcha-latte': {
    key: 'cup-matcha-latte',
    path: '/assets/images/cup-matcha-latte.png',
    label: 'Matcha Green Tea Latte',
    aspect: 'square',
    category: 'menu',
  },
  'cake-chicago-cheesecake': {
    key: 'cake-chicago-cheesecake',
    path: '/assets/images/cake-chicago-cheesecake.png',
    label: 'Chicago Cheesecake',
    aspect: 'square',
    category: 'menu',
  },
  'cake-speculoos-cheesecake': {
    key: 'cake-speculoos-cheesecake',
    path: '/assets/images/cake-speculoos-cheesecake.png',
    label: 'Speculoos Cheesecake',
    aspect: 'square',
    category: 'menu',
  },
  'cake-chocolate-cake': {
    key: 'cake-chocolate-cake',
    path: '/assets/images/cake-chocolate-cake.png',
    label: 'Classic Chocolate Cake',
    aspect: 'square',
    category: 'menu',
  },
  'pastry-butter-croissant': {
    key: 'pastry-butter-croissant',
    path: '/assets/images/pastry-butter-croissant.png',
    label: 'All-Butter Croissant',
    aspect: 'square',
    category: 'menu',
  },

  // Squishies
  'squishy-latte': {
    key: 'squishy-latte',
    path: '/assets/images/squishy-latte.png',
    label: 'Locked-In Latte Plush',
    aspect: 'square',
    category: 'squishy',
  },
  'squishy-brownie': {
    key: 'squishy-brownie',
    path: '/assets/images/squishy-brownie.png',
    label: 'Burnt-Out Brownie Plush',
    aspect: 'square',
    category: 'squishy',
  },
  'squishy-frappe': {
    key: 'squishy-frappe',
    path: '/assets/images/squishy-frappe.png',
    label: 'Flow-State Frappé Plush',
    aspect: 'square',
    category: 'squishy',
  },
  'squishy-croissant': {
    key: 'squishy-croissant',
    path: '/assets/images/squishy-croissant.png',
    label: 'Care-Free Croissant Plush',
    aspect: 'square',
    category: 'squishy',
  },
  'squishy-golden-bean': {
    key: 'squishy-golden-bean',
    path: '/assets/images/squishy-golden-bean.png',
    label: 'Golden Bean Squishy',
    aspect: 'square',
    category: 'squishy',
  },

  // Handbook Cover Stickers
  'sticker-forum': {
    key: 'sticker-forum',
    path: '/assets/images/sticker-forum.png',
    label: 'Forum Focus Star',
    aspect: 'square',
    category: 'sticker',
  },
  'sticker-le-quest': {
    key: 'sticker-le-quest',
    path: '/assets/images/sticker-le-quest.png',
    label: 'Cozy Brownie Seal',
    aspect: 'square',
    category: 'sticker',
  },
  'sticker-downtown-east': {
    key: 'sticker-downtown-east',
    path: '/assets/images/sticker-downtown-east.png',
    label: 'Flow-State Swirl',
    aspect: 'square',
    category: 'sticker',
  },
  'sticker-amk-hub': {
    key: 'sticker-amk-hub',
    path: '/assets/images/sticker-amk-hub.png',
    label: 'AMK Squad Badge',
    aspect: 'square',
    category: 'sticker',
  },
};
