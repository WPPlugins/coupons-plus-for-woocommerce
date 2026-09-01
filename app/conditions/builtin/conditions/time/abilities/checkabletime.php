<?php

namespace CouponsPlus\App\Conditions\BuiltIn\Conditions\Time\Abilities;

use CouponsPlusDependencies\Carbon\Carbon;

interface CheckableTime
{
    public function matches(Carbon $date): bool;
}