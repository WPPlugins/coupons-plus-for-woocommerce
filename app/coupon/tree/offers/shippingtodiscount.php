<?php

namespace CouponsPlus\App\Coupon\Tree\Offers;

use CouponsPlus\App\Coupon\Tree\Offers\Abilities\AmountToDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\Abilities\OfferType;
use CouponsPlus\App\Offers\BuiltIn\ShippingDiscount;
use WC_Coupon;


class ShippingToDiscount implements AmountToDiscount, OfferType
{

    public ShippingDiscount $shippingDiscount;

    /*
     * This is not a "multiply the discount by this qty". It is instead saying the discount was calculated across this qty of items. It's a *post* valsue, not a *pre*.
     */
    public int $calculatedQty = 1;
    private string $offerType;

    public function __construct(string $offerType, ShippingDiscount $shippingDiscount)
    {
        $this->shippingDiscount = $shippingDiscount;
        $this->offerType = $offerType;
    }

    public function getAmount(): float
    {
        return 0; // so that when its weighted against cart & item discounts this comes last.
    }

    public function getOfferType(): string
    {
        return $this->offerType;
    }
}