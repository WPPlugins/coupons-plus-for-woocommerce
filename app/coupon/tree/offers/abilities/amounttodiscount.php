<?php

namespace CouponsPlus\App\Coupon\Tree\Offers\Abilities;

interface AmountToDiscount
{
    public function getAmount(): float;
}