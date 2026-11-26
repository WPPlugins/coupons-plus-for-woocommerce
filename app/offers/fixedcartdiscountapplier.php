<?php

namespace CouponsPlus\App\Offers;

use CouponsPlus\App\Coupon\Tree\Offers\CartItemToDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\FixedCartDiscount;
use CouponsPlus\App\Offers\Abilities\OfferApplier;

class FixedCartDiscountApplier implements OfferApplier
{
    public function canHandle($discount): bool
    {
        return $discount instanceof FixedCartDiscount;
    }

    /**
     * @param FixedCartDiscount $discount
     * @return void
     */
    public function apply($discount): void
    {
        (object) $cartDiscountAmount = new CouponCartDiscountAmount($discount->coupon);

        $cartDiscountAmount->setOfferType($discount->getOfferType());
        $cartDiscountAmount->addAmount($discount->getAmount());
    }
}