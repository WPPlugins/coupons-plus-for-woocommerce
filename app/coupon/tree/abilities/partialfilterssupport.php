<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface PartialFiltersSupport
{
    public function supportsFilter(string $type) : bool;
}