<?php

namespace CouponsPlus\App\Coupon\Tree\Offers\Abilities;

interface OfferType
{
    /**
     * eg: 'BuyXGetX'
     */
    public function getOfferType(): string;
}