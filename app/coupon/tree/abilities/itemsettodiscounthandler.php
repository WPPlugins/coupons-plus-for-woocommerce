<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Coupon\Tree\ItemSetsToDiscount\ItemsSetToDiscount;

interface ItemSetToDiscountHandler
{
    public function handle(ItemsSetToDiscount $itemSetToDiscount);
}