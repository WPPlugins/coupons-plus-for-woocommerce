<?php

namespace CouponsPlus\App\Coupon\Tree\Sets;

use CouponsPlus\App\Conditions\Abilities\ItemsSetFilter;

abstract class ItemsSetFilterDecorator implements ItemsSetFilter
{
    protected ItemsSetFilter $itemsSetFilter;

    public function __construct(ItemsSetFilter $itemsSetFilter)
    {
        $this->itemsSetFilter = $itemsSetFilter;
    }
}