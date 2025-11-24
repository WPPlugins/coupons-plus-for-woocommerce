<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface OverloadableFindableOffersFromBranch
{
    public function canFindFrom(Branch $branch) : bool; 
}