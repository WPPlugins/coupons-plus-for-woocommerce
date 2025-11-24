<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface WithFilterableCheck
{
    public function canFilterItems() : bool;
}