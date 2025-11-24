<?php

namespace CouponsPlus\App\Coupon\Tree\ItemSetsToDiscount;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\ItemToDiscount;

class ItemsSetToDiscount
{
    /**
     * @readonly
     */
    public ItemsSet $itemsSet;
    /**
     * @readonly
     */
    public ItemToDiscount $productToDiscount;

    public function __construct(ItemsSet $itemsSet, ItemToDiscount $productToDiscount)
    {
        $this->itemsSet = $itemsSet;
        $this->productToDiscount = $productToDiscount;
    }

    /**
     * This wil check if the items in the set fill the desired discount quantity.
     * eg: if we want to discount 3 items, and we have 2, this will return false.
     */
    public function canFillTheRequiredQuantity() : bool
    {
        return $this->itemsSet->getTotalQuantity() >= $this->productToDiscount->getDiscountOptions()->quantity;
    }

    public function canPartiallyFillTheRequiredQuantity() : bool
    {
        if (!$this->itemsSet->getTotalQuantity()) {
            return false;
        }
        // ok so the itemsset does have items!
        return $this->itemsSet->getTotalQuantity() < $this->productToDiscount->getDiscountOptions()->quantity;

    }

    public function getMissingQuantity() : int
    {
        /**
         * Always return 0 even if we have more then the required quantity.
         */
        if ($this->canFillTheRequiredQuantity()) {
            return 0;
        }

        return $this->productToDiscount->getDiscountOptions()->quantity - $this->itemsSet->getTotalQuantity();
    }
}