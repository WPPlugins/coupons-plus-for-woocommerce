<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Coupon\Tree\Abilities\FindableOffersFromBranch;
use CouponsPlus\App\Factory\Abilities\OverloadableFactory;

abstract class FindableOffersFromBranchComposite implements FindableOffersFromBranch
{
    /** @property FindableOffersFromBranch&OverloadableFactory $findableOffersFromBranch */
    protected $findableOffersFromBranch;

    public function __construct(FindableOffersFromBranch $findableOffersFromBranch)
    {
        $this->findableOffersFromBranch = $findableOffersFromBranch;
    } 
}