<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\Original\Characters\StringManager;

interface TestableData extends CardData, WithTestableParent, WithNodeData, WithFilterableCheck
{
    public function getTestableType() : StringManager; //condition|filter
}