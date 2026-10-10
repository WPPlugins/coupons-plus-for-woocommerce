const { registerCheckoutFilters } = window.wc.blocksCheckout;

const formatDiscount = (customData) => {
    const currencySettings = window.wcSettings?.currency || {};
    const minor = Math.round(
        customData.discount_amount * Math.pow(10, currencySettings.minorUnit || 2)
    );
    return window.wc.priceFormat.formatPrice(minor, currencySettings);
};

const isCartPage = () => !!document.querySelector('.wp-block-woocommerce-cart');

const modifyItemName = (defaultValue, extensions, args) => {
    const customData = extensions?.['coupons-plus'];
    if (!customData?.has_discount) return defaultValue;

    // Badge markup only on the cart page, where HTML is rendered
    if (isCartPage()) {
        return `${defaultValue} <div class="wc-block-components-product-badge wc-block-components-sale-badge">${customData.discount_amount_formatted} OFF</div>`;
    }

    // Mini cart, checkout summary, etc.: plain text
    return `${defaultValue} (${formatDiscount(customData)} off)`;
};

const modifyCartItemPrice = (defaultValue, extensions) => {
    const customData = extensions?.['coupons-plus'];
    if (!customData?.has_discount) return defaultValue;

    return `${defaultValue} (-${formatDiscount(customData)})`;
};


registerCheckoutFilters('coupons-plus', {
    itemName: modifyItemName,
    cartItemPrice: modifyCartItemPrice,
});
