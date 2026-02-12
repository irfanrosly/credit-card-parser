export type Category =
    | 'FOOD'
    | 'GROCERIES'
    | 'SHOPPING'
    | 'TRANSPORT'
    | 'UTILITIES'
    | 'HEALTH'
    | 'FINANCIAL'
    | 'TRAVEL'
    | 'UNCATEGORIZED';

export const getCategory = (description: string): Category => {
    const desc = description.toUpperCase();

    // --- 1. FINANCIAL (Repayments, Transfers, Interest) ---
    if (desc.includes('PYMT') || desc.includes('PAYMENT') || desc.includes('TRANSFER')) return 'FINANCIAL';
    if (desc.includes('CASH REBATE') || desc.includes('INTEREST') || desc.includes('BALANCE')) return 'FINANCIAL';

    // --- 2. TRANSPORT (Fuel, Parking, Tolls) ---
    if (desc.includes('SETEL') || desc.includes('PETRONAS') || desc.includes('SHELL') || desc.includes('CALTEX')) return 'TRANSPORT';
    if (desc.includes('TOUCH N GO') || desc.includes('TNG')) return 'TRANSPORT';

    // --- 3. TRAVEL (Airlines, Hotels) ---
    if (desc.includes('FIREFLY') || desc.includes('AIRASIA') || desc.includes('MALAYSIA AIRLINE')) return 'TRAVEL';
    if (desc.includes('HOTEL') || desc.includes('AGODA') || desc.includes('BOOKING.COM')) return 'TRAVEL';

    // --- 4. UTILITIES & SUBSCRIPTIONS ---
    if (desc.includes('TNB') || desc.includes('TENAGA')) return 'UTILITIES';
    if (desc.includes('TM TECH') || desc.includes('UNIFI') || desc.includes('TELEKOM')) return 'UTILITIES';
    if (desc.includes('U MOBILE') || desc.includes('MAXIS') || desc.includes('CELCOM') || desc.includes('DIGI')) return 'UTILITIES';
    if (desc.includes('NETFLIX') || desc.includes('APPLE.COM') || desc.includes('SPOTIFY') || desc.includes('GOOGLE')) return 'UTILITIES';

    // --- 5. SHOPPING (Clothes, Electronics, E-commerce) ---
    if (desc.includes('TIKTOK') || desc.includes('SHOPEE') || desc.includes('LAZADA')) return 'SHOPPING';
    if (desc.includes('UNIQLO') || desc.includes('ZARA') || desc.includes('H&M') || desc.includes('COTTON ON')) return 'SHOPPING';
    if (desc.includes('MR DIY') || desc.includes('DAISO')) return 'SHOPPING';
    if (desc.includes('CITY CHAIN') || desc.includes('SPEX OPTIC') || desc.includes('SITI KHADIJAH')) return 'SHOPPING';
    if (desc.includes('IKEA') || desc.includes('FURNITURE')) return 'SHOPPING';

    // --- 6. GROCERIES (Supermarkets, Marts) ---
    if (desc.includes('99 SPEEDMART') || desc.includes('KK MART') || desc.includes('7-ELEVEN')) return 'GROCERIES';
    if (desc.includes('JAYA GROCER') || desc.includes('VILLAGE GROCER') || desc.includes('LOTUS') || desc.includes('TESCO')) return 'GROCERIES';
    if (desc.includes('GIANT') || desc.includes('AEON') || desc.includes('ZEMART') || desc.includes('ECONSAFE')) return 'GROCERIES';
    if (desc.includes('22 MART')) return 'GROCERIES';

    // --- 7. FOOD & BEVERAGE ---
    if (desc.includes('ZUS COFFEE') || desc.includes('STARBUCKS') || desc.includes('COFFEE BEAN')) return 'FOOD';
    if (desc.includes('MCDONALDS') || desc.includes('KFC') || desc.includes('BURGER KING') || desc.includes('PIZZA HUT')) return 'FOOD';
    if (desc.includes('FAMILYMART') || desc.includes('CU MART')) return 'FOOD'; // Often used for quick meals
    if (desc.includes('LAKSA') || desc.includes('NASI') || desc.includes('RESTORAN') || desc.includes('CAFE') || desc.includes('KITCHEN')) return 'FOOD';
    if (desc.includes('GRABFOOD') || desc.includes('FOODPANDA')) return 'FOOD';

    // --- 8. HEALTH ---
    if (desc.includes('PHARMACY') || desc.includes('WATSONS') || desc.includes('GUARDIAN') || desc.includes('CARING')) return 'HEALTH';
    if (desc.includes('CLINIC') || desc.includes('KLINIK') || desc.includes('HOSPITAL') || desc.includes('DOCTOR') || desc.includes('SEEHAT')) return 'HEALTH';

    return 'UNCATEGORIZED';
};