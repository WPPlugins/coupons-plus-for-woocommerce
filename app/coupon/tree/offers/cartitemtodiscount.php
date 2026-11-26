<?php

namespace CouponsPlus\App\Coupon\Tree\Offers;

use CouponsPlus\App\Coupon\Tree\Offers\Abilities\AmountToDiscount;
use CouponsPlus\App\Coupon\Tree\Offers\Abilities\OfferType;
use WC_Coupon;

class CartItemToDiscount implements AmountToDiscount, OfferType
{

    public string $cartItemKey;
    public float $cartItemDiscountAmount;
    public string $originKey;
    public WC_Coupon $coupon;

    /*
     * This is not a "multiply the discount by this qty". It is instead saying the discount was calculated across this qty of items. It's a *post* value, not a *pre*.
     */
    public int $calculatedQty = 1;
    private string $offerType;

    public function __construct(WC_Coupon $coupon, string $offerType, string $originKey, string $cartItemKey, float $cartItemDiscountAmount)
    {
        $this->cartItemKey = $cartItemKey;
        $this->cartItemDiscountAmount = $cartItemDiscountAmount;
        $this->originKey = $originKey;
        $this->coupon = $coupon;
        $this->offerType = $offerType;
    }

    public function getAmount(): float
    {
        return $this->cartItemDiscountAmount;
    }

    public function getOfferType(): string
    {
        return $this->offerType;
    }
}