<?php

namespace CouponsPlus\App\Coupon\Tree\Offers;

use CouponsPlus\App\Coupon\Tree\Offers\Abilities\AmountToDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\Abilities\OfferType;
use WC_Coupon;

/**
 * No, this aint no shallow module. Why? Type matters. This defines a FixedCartDiscount which an Applier can pick and use.
 * This type is also a AmountToDiscount, which means it can be analyzed to figure out the biggest discount for an offer.
 */
class FixedCartDiscount implements AmountToDiscount, OfferType
{

    private float $amount;
    public WC_Coupon $coupon;
    private string $offerType;

    public function __construct(WC_Coupon $coupon, string $offerType, float $amount)
    {

        $this->amount = $amount;
        $this->coupon = $coupon;
        $this->offerType = $offerType;
    }

    public function getAmount(): float
    {
        return $this->amount;
    }

    public function getOfferType(): string
    {
        return $this->offerType;
    }
}