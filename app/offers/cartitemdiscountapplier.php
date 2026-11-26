<?php

namespace CouponsPlus\App\Offers;

use CouponsPlus\App\Coupon\Tree\Offers\CartItemToDiscount;
use CouponsPlus\App\Offers\Abilities\OfferApplier;
use WC_Coupon;

class CartItemDiscountApplier implements OfferApplier
{
    public function canHandle($discount): bool
    {
        return $discount instanceof CartItemToDiscount;
    }

    /**
     * @param CartItemToDiscount $discount
     * @return void
     */
    public function apply($discount): void
    {
        (object)$couponDiscount = new CouponItemDiscountAmount($discount->coupon);
        $couponDiscount->addCartItemKey($discount->cartItemKey);
        // this key identifies this unique Discount for all CouponItemDiscountAmount instances
        $couponDiscount->setUniqueKey($discount->originKey);

        $couponDiscount->setOfferType($discount->getOfferType());
        $couponDiscount->addAmount(
            $discount->cartItemDiscountAmount,
            $discount->calculatedQty
        );

    }
}