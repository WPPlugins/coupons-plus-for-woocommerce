<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\Branch;
use CouponsPlus\App\Coupon\CartComponentsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\FindableOffersFromBranch;
use CouponsPlus\App\Coupon\Tree\Finders\Sets\OffersDataSet;
use CouponsPlus\App\Factory\Abilities\OverloadableFactory;

class LeavesBranchRuntimeOffersFinder implements FindableOffersFromBranch, OverloadableFactory
{
    /** @param Branch $value */
    public function canCreate( $value): bool
    {
        return $value->getType()->is('offers');            
    } 

    public function findOffers(ItemsSet $itemsSet, Branch $branch): CartComponentsSet
    {
        (object) $offersDataSet = new OffersDataSet($branch->getChildren()->asArray());

        /**
         * Always set the itemsSet instead of adding its items
         *in order to preserve its state
         */
        $offersDataSet->setItemsSet($itemsSet);

        return $offersDataSet;
    } 
}