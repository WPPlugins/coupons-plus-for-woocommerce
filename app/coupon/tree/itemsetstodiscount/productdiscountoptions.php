<?php

namespace CouponsPlus\App\Coupon\Tree\ItemSetsToDiscount;

use CouponsPlus\Original\Characters\StringManager;

/**
 * A simple Data Transfer Object, idc if mutable. I don't want to create getters and setters.
 */
class ProductDiscountOptions
{

    public StringManager $discountType;
    public float $discountAmount;
    public int $quantity;

    public function __construct(
        StringManager $discountType,
        float $discountAmount,
        int $quantity
    )
    {
        $this->quantity = $quantity;
        $this->discountAmount = $discountAmount;
        $this->discountType = $discountType;
    }
}