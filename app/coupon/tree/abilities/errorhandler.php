<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use Throwable;

interface ErrorHandler
{
    public function onError(Throwable $exception); 
}