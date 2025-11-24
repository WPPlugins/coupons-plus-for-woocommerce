<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Coupon\Tree\ItemSetsToDiscount\ItemsSetToDiscount;

interface OptionalItemSetToDiscountHandler
{
    public function canHandle(ItemsSetToDiscount $itemsSetToDiscount) : bool;
}