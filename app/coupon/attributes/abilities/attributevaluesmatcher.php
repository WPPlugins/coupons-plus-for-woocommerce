<?php

namespace CouponsPlus\App\Coupon\Attributes\Abilities;

use CouponsPlus\Original\Collections\Collection;

interface AttributeValuesMatcher
{
    public function matches(Collection $attribute) : bool;
}