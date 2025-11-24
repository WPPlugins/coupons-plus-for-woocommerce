<?php

namespace CouponsPlus\App\Coupon\Meta;

use CouponsPlus\Original\Collections\Collection;

#[\AllowDynamicProperties]
Abstract Class CouponComponentMeta
{
    abstract public function getOptions() : Collection;
}