<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Coupon\Tree\TestableGroup;

interface Node
{
    public function getBranch() : Branch;
    public function getTestable() : TestableGroup; 
}