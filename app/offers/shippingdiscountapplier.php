<?php

namespace CouponsPlus\App\Offers;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Offers\CartItemToDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\FixedCartDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\ShippingToDiscount;
use CouponsPlus\App\Offers\Abilities\OfferApplier;

class ShippingDiscountApplier implements OfferApplier
{
    public function canHandle($discount): bool
    {
        return $discount instanceof ShippingToDiscount;
    }

    /**
     * @param ShippingToDiscount $discount
     * @return void
     */
    public function apply($discount): void
    {
        // using the old ways for now brother... for a quick patch
        $discount->shippingDiscount->apply(new ItemsSet([]));
    }
}