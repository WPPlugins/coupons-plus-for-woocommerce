<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Coupon\Tree\ItemSetsToDiscount\ItemsSetToDiscountCollection;

/**
 * It's called Collection instead of just ItemSetSToDiscount the handler for the ItemSetToDiscount has a very similar name,
 * with just an "s" in the middle of the long name. so let's use Collection to make it easier to raed & understand.
 */
interface ItemSetToDiscountCollectionHandler
{
    public function handle(ItemsSetToDiscountCollection $itemsSetsToDiscount);
}