<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Offers\Offer;

interface Leaf
{
    public function getAction(): Offer; 
}